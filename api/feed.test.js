import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { feedBrand } from "./_lib/feedBrand.js";

const row = (asin, name, price, photo = `https://m.media-amazon.com/${asin}.jpg`) => ({
  c: [
    { v: asin },
    { v: name },
    { v: "Juguetes" },
    { v: price },
    { v: price * 1.3 },
    { v: photo },
    { v: "Si" },
  ],
});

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
      row("B0LEGO", "LEGO Minecraft Minibiomas de Juguete & Decoración", 44),
      row("B0WYBOT", "WYBOT Robot de piscina A1 con 4 ciclos de limpieza", 224.5),
      row("B0GEN", "Lámpara de escritorio regulable con pinza", 12),
      row("B0NOFOTO", "Taza de cerámica grande para café", 9, ""),
    ],
  },
})});`;

describe("feedBrand", () => {
  it("usa la marca detectada o la primera palabra en mayúsculas", () => {
    expect(feedBrand({ title: "LEGO City", brand: { name: "LEGO" } })).toBe("LEGO");
    expect(feedBrand({ title: "WYBOT Robot de piscina", brand: null })).toBe("WYBOT");
    expect(feedBrand({ title: "LCLCTEK® Batería", brand: null })).toBe("LCLCTEK");
    expect(feedBrand({ title: "LED Tira de luces", brand: null })).toBeNull();
    expect(feedBrand({ title: "Lámpara de mesa", brand: null })).toBeNull();
  });
});

describe("api/feed", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("VITE_SHEET_ID", "sheet");
    vi.stubEnv("VITE_SITE_URL", "https://tienda.es");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(GVIZ)),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  const get = async (search = "") => {
    const { GET } = await import("./feed.js");
    return GET(new Request(`https://tienda.es/api/feed${search}`));
  };

  it("genera el catálogo para Google Merchant con precio de venta y enlace", async () => {
    const res = await get();
    const xml = await res.text();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("xml");
    expect(xml).toContain('xmlns:g="http://base.google.com/ns/1.0"');
    expect(xml).toContain("<g:id>B0LEGO</g:id>");
    expect(xml).toContain("<g:price>44.00 EUR</g:price>");
    expect(xml).toContain("<g:brand>LEGO</g:brand>");
    expect(xml).toContain("<g:brand>WYBOT</g:brand>");
    expect(xml).toContain("&amp; Decoración");
    expect(xml).toMatch(/<link>https:\/\/tienda\.es\/producto\/B0LEGO\/[^<]+<\/link>/);
    // Sin precio tachado (no es un precio anterior propio) ni productos sin foto.
    expect(xml).not.toContain("sale_price");
    expect(xml).not.toContain("B0NOFOTO");
    // Producto genérico: sin marca para Google…
    expect(xml).toMatch(/<g:id>B0GEN<\/g:id>(?:(?!<\/item>).)*<\/item>/);
    expect(xml.match(/<g:id>B0GEN<\/g:id>((?!<\/item>).)*/)[0]).not.toContain("g:brand");
  });

  it("para Meta, los productos genéricos llevan el nombre de la tienda como marca", async () => {
    const xml = await (await get("?canal=meta")).text();
    expect(xml.match(/<g:id>B0GEN<\/g:id>((?!<\/item>).)*/)[0]).toContain(
      "<g:brand>Caza Ofertas</g:brand>",
    );
  });

  it("si falla la hoja responde 503 para que se reintente", async () => {
    fetch.mockImplementation(async () => new Response("", { status: 500 }));
    expect((await get()).status).toBe(503);
  });
});
