import { describe, expect, it } from "vitest";
import { makeRoute } from "../lib/route";
import { getPageMeta, jsonForScript, renderHeadTags } from "./meta";

const base = { origin: "https://tienda.es", storeName: "Caza Ofertas", maxDiscount: 44 };

const product = {
  id: "B0TEST",
  title: "LEGO Minecraft Minibiomas de Juguete - Decoración para el dormitorio",
  shortTitle: "LEGO Minecraft Minibiomas de Juguete",
  category: "Juguetes",
  price: 44,
  originalPrice: 59.22,
  discount: 26,
  image: "https://m.media-amazon.com/x.jpg",
  brand: { name: "LEGO", tier: 1, mega: true },
};

describe("getPageMeta", () => {
  it("portada: indexable, con datos de la tienda y buscador", () => {
    const meta = getPageMeta({ ...base, route: makeRoute() });
    expect(meta.canonical).toBe("https://tienda.es/");
    expect(meta.robots).toMatch(/^index/);
    expect(meta.title).toContain("-44 %");
    expect(meta.jsonLd.map((d) => d["@type"])).toEqual(["Organization", "WebSite"]);
  });

  it("producto: título con precio, imagen, canónica y schema Product con oferta", () => {
    const meta = getPageMeta({
      ...base,
      route: makeRoute({ product: "B0TEST" }),
      product,
    });
    expect(meta.title).toMatch(/^LEGO Minecraft.*44,00/);
    expect(meta.description).toMatch(/en lugar de 59,22.*-26 %/);
    expect(meta.canonical).toBe(
      "https://tienda.es/producto/B0TEST/lego-minecraft-minibiomas-de-juguete",
    );
    expect(meta.image).toBe(product.image);
    const [schema, crumbs] = meta.jsonLd;
    expect(schema).toMatchObject({
      "@type": "Product",
      brand: { name: "LEGO" },
      offers: { price: "44.00", priceCurrency: "EUR" },
    });
    expect(crumbs.itemListElement[1].item).toBe("https://tienda.es/categoria/juguetes");
  });

  it("producto con nombre largo: recorta el nombre pero mantiene precio y tienda", () => {
    const long =
      "WYBOT Robot de piscina A1 con 4 ciclos de limpieza selectable con batería";
    const meta = getPageMeta({
      ...base,
      route: makeRoute({ product: "B0TEST" }),
      product: { ...product, title: long, shortTitle: long, price: 224.5 },
    });
    expect(meta.title).toMatch(
      /^WYBOT Robot de piscina.*… por 224,50 € \| Caza Ofertas$/,
    );
    expect(meta.title.length).toBeLessThanOrEqual(70);
    expect(meta.jsonLd[0].offers.hasMerchantReturnPolicy.merchantReturnDays).toBe(14);
  });

  it("categoría: canónica sin filtros y con página", () => {
    const route = makeRoute({ cat: "juguetes", sort: "price-asc", page: 2 });
    expect(getPageMeta({ ...base, route, category: "Juguetes" }).canonical).toBe(
      "https://tienda.es/categoria/juguetes",
    );
    const paged = makeRoute({ cat: "juguetes", page: 2 });
    expect(getPageMeta({ ...base, route: paged, category: "Juguetes" }).canonical).toBe(
      "https://tienda.es/categoria/juguetes?page=2",
    );
  });

  it("no indexa búsquedas, favoritos ni páginas inexistentes", () => {
    expect(getPageMeta({ ...base, route: makeRoute({ q: "x" }) }).robots).toMatch(
      /^noindex/,
    );
    expect(
      getPageMeta({ ...base, route: makeRoute({ view: "favorites" }) }).robots,
    ).toMatch(/^noindex/);
    const missing = getPageMeta({ ...base, route: makeRoute({ notFound: true }) });
    expect(missing).toMatchObject({ status: 404, robots: "noindex, follow" });
    expect(
      getPageMeta({ ...base, route: makeRoute({ product: "X" }), productMissing: true })
        .status,
    ).toBe(404);
  });
});

describe("renderHeadTags", () => {
  it("escapa el contenido y no permite cerrar el script JSON-LD", () => {
    const meta = getPageMeta({
      ...base,
      route: makeRoute({ product: "B0TEST" }),
      product: { ...product, shortTitle: 'Taza "</script><b>' },
    });
    const html = renderHeadTags(meta, "Caza Ofertas");
    expect(html).not.toContain("</script><b>");
    expect(html).toContain("&quot;");
    const json = jsonForScript({ a: "</script>" });
    expect(json).not.toContain("</script>");
    expect(JSON.parse(json)).toEqual({ a: "</script>" });
  });
});
