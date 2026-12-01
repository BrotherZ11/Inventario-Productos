import path from "node:path";
import { pathToFileURL } from "node:url";
import { brotliCompressSync } from "node:zlib";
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

/**
 * En local no existen las funciones de Vercel: /api/catalog se sirve desde
 * aquí con el mismo código que en producción (api/catalog.js), tanto en
 * `npm run dev` como en `npm run preview`.
 */
function localCatalogApi() {
  const handler = (load) => async (req, res, next) => {
    try {
      const { GET } = await load();
      const response = await GET(new Request("http://localhost/api/catalog"));
      res.statusCode = response.status;
      response.headers.forEach((value, key) => res.setHeader(key, value));
      let body = Buffer.from(await response.arrayBuffer());
      // Comprimido como en Vercel, para medir en local con datos realistas.
      if (/\bbr\b/.test(req.headers["accept-encoding"] ?? "")) {
        body = brotliCompressSync(body);
        res.setHeader("content-encoding", "br");
      }
      res.end(body);
    } catch (error) {
      next(error);
    }
  };
  return {
    name: "local-catalog-api",
    configureServer(server) {
      server.middlewares.use(
        "/api/catalog",
        handler(() => server.ssrLoadModule("/api/catalog.js")),
      );
    },
    configurePreviewServer(server) {
      const file = pathToFileURL(path.resolve("api/catalog.js")).href;
      server.middlewares.use(
        "/api/catalog",
        handler(() => import(file)),
      );
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const siteUrl = resolveSiteUrl(env);
  // El servidor local (dev y preview) necesita las variables sin prefijo
  // (SHEET_ID…) del archivo .env para leer la hoja, igual que en Vercel.
  if (command === "serve") {
    for (const [key, value] of Object.entries(loadEnv(mode, process.cwd(), ""))) {
      process.env[key] ??= value;
    }
  }

  return {
    plugins: [
      react(),
      // React Compiler: memoización automática de componentes y hooks.
      babel({ presets: [reactCompilerPreset()] }),
      tailwindcss(),
      seoHead(env, siteUrl),
      localCatalogApi(),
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
