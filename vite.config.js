import { defineConfig, loadEnv } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { getPageMeta, renderHeadTags, escapeHtml } from "./src/seo/meta.js";
import { makeRoute } from "./src/lib/route.js";

/** URL pública de la web: VITE_SITE_URL o el dominio de producción de Vercel. */
function resolveSiteUrl(env) {
  const configured = env.VITE_SITE_URL || process.env.VITE_SITE_URL;
  if (configured) return configured.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercel ? `https://${vercel}` : "";
}

/**
 * Rellena el bloque <!--seo--> de index.html con los metadatos de la portada
 * (con URLs absolutas, que exigen Google, WhatsApp, Facebook…) y añade las
 * etiquetas de verificación de Google Search Console y AdSense si existen.
 */
function seoHead(env, siteUrl) {
  return {
    name: "seo-head",
    transformIndexHtml(html) {
      const storeName = env.VITE_STORE_NAME || "Caza Ofertas";
      const origin = siteUrl || "";
      const meta = getPageMeta({ route: makeRoute(), origin, storeName });
      const extra = [];
      if (env.VITE_GOOGLE_SITE_VERIFICATION) {
        extra.push(
          `<meta name="google-site-verification" content="${escapeHtml(env.VITE_GOOGLE_SITE_VERIFICATION)}" />`,
        );
      }
      if (/^ca-pub-\d+$/.test(env.VITE_ADSENSE_CLIENT ?? "")) {
        extra.push(
          `<meta name="google-adsense-account" content="${env.VITE_ADSENSE_CLIENT}" />`,
        );
      }
      // Sin dominio conocido (desarrollo local) se omiten las URLs absolutas.
      const head = origin
        ? renderHeadTags(meta, storeName)
        : `<title>${escapeHtml(meta.title)}</title>\n    <meta name="description" content="${escapeHtml(meta.description)}" />`;
      return html.replace(
        /<!--seo-->[\s\S]*?<!--\/seo-->/,
        `<!--seo-->\n    ${[head, ...extra].join("\n    ")}\n    <!--/seo-->`,
      );
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const siteUrl = resolveSiteUrl(env);

  return {
    plugins: [
      react(),
      // React Compiler: memoización automática de componentes y hooks.
      babel({ presets: [reactCompilerPreset()] }),
      tailwindcss(),
      seoHead(env, siteUrl),
    ],
    define: {
      "import.meta.env.VITE_SITE_URL": JSON.stringify(siteUrl),
    },
    test: {
      environment: "node",
      include: ["src/**/*.test.js", "api/**/*.test.js"],
    },
  };
});
