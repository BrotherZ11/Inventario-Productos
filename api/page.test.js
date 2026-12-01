import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const TEMPLATE = `<!doctype html><html><head>
<!--seo--><title>x</title><!--/seo-->
<script type="module" src="/assets/index-abc.js"></script></head>
<body><div id="root"></div></body></html>`;

// Respuesta de Google Sheets (gviz) con un producto.
const GVIZ = `/*O_o*/google.visualization.Query.setResponse(${JSON.stringify({
  status: "ok",
  table: {
    cols: [
      "ASIN",
      "Name",
      "Categoria",
      "Precio Venta",
      "Consideration Amount",
      "Foto",
      "Disponible",
    ].map((label) => ({ label })),
    rows: [
      {
        c: [
          { v: "B0LEGO" },
          {
            v: "LEGO Minecraft Minibiomas de Juguete - Decoración para el Dormitorio Juvenil",
          },
          { v: "Juguetes" },
          { v: 44 },
          { v: 59.22 },
          { v: "https://m.media-amazon.com/lego.jpg" },
          { v: "Si" },
        ],
      },
    ],
  },
})});`;

describe("api/page", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("VITE_SHEET_ID", "sheet");
    vi.stubEnv("VITE_SITE_URL", "https://tienda.es");
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url) =>
        String(url).endsWith("/index.html") ? new Response(TEMPLATE) : new Response(GVIZ),
      ),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  const get = async (path) => {
    const { GET } = await import("./page.js");
    return GET(new Request(`https://tienda.es/api/page?path=${path}`));
  };

  it("sirve la ficha con título, imagen, canónica, schema y contenido", async () => {
    const res = await get("producto/B0LEGO/lego");
    const html = await res.text();
    expect(res.status).toBe(200);
    expect(html).toContain(
      "<title>LEGO Minecraft Minibiomas de Juguete por 44,00 € | Caza Ofertas</title>",
    );
    expect(html).toContain('content="https://m.media-amazon.com/lego.jpg"');
    expect(html).toContain(
      'rel="canonical" href="https://tienda.es/producto/B0LEGO/lego-minecraft-minibiomas-de-juguete"',
    );
    expect(html).toContain('"@type":"Product"');
    expect(html).toContain("<h1>LEGO Minecraft Minibiomas de Juguete</h1>");
    expect(html).toContain('/assets/index-abc.js"');
    expect(res.headers.get("cache-control")).toContain("s-maxage");
  });

  it("devuelve 404 (sin indexar) para productos y rutas que no existen", async () => {
    for (const path of ["producto/NOPE", "no/existe"]) {
      const res = await get(path);
      expect(res.status).toBe(404);
      expect(await res.text()).toContain('content="noindex, follow"');
    }
  });

  it("si no puede leer index.html, redirige a la portada con el enlace antiguo", async () => {
    fetch.mockImplementation(async () => new Response("", { status: 500 }));
    const res = await get("producto/B0LEGO");
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("https://tienda.es/?shared=B0LEGO");
  });

  it("si falla la hoja, sirve la página con metadatos genéricos", async () => {
    fetch.mockImplementation(async (url) =>
      String(url).endsWith("/index.html")
        ? new Response(TEMPLATE)
        : new Response("", { status: 500 }),
    );
    const res = await get("categoria/juguetes");
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('<div id="root"></div>');
  });
});
