import { describe, expect, it } from "vitest";
import { buildUrl, makeRoute, parseLocation, productPath } from "./route";

describe("parseLocation", () => {
  it("lee la portada", () => {
    expect(parseLocation("/")).toEqual(makeRoute());
  });

  it("lee las secciones, categorías y búsquedas", () => {
    expect(parseLocation("/top").view).toBe("top");
    expect(parseLocation("/novedades").view).toBe("new");
    expect(parseLocation("/catalogo", "?price=0-20&page=3")).toMatchObject({
      view: "all",
      price: "0-20",
      page: 3,
    });
    expect(parseLocation("/categoria/hogar-cocina").cat).toBe("hogar-cocina");
    expect(
      parseLocation("/buscar", "?q=auriculares&cat=electronica&sort=price-asc"),
    ).toEqual(makeRoute({ q: "auriculares", cat: "electronica", sort: "price-asc" }));
  });

  it("lee y escribe el filtro de marcas", () => {
    expect(parseLocation("/catalogo", "?marca=ugreen,Xega,ugreen").brands).toEqual([
      "ugreen",
      "xega",
    ]);
    expect(parseLocation("/catalogo").brands).toEqual([]);
    expect(buildUrl(makeRoute({ view: "all", brands: ["ugreen", "xega"] }))).toBe(
      "/catalogo?marca=ugreen,xega",
    );
    expect(
      buildUrl(makeRoute({ cat: "Coche", brands: ["ottocast"], price: "20-50" })),
    ).toBe("/categoria/coche?price=20-50&marca=ottocast");
  });

  it("lee una ficha de producto y la página que había debajo", () => {
    expect(parseLocation("/producto/B0ABC/reloj-ninos")).toMatchObject({
      product: "B0ABC",
      productSlug: "reloj-ninos",
    });
    const background = makeRoute({ view: "top" });
    expect(parseLocation("/producto/B0ABC", "", "", background)).toMatchObject({
      view: "top",
      product: "B0ABC",
    });
  });

  it("lee las páginas legales y marca las rutas desconocidas", () => {
    expect(parseLocation("/privacidad").legal).toBe("privacidad");
    expect(parseLocation("/difundir").promo).toBe(true);
    expect(buildUrl(parseLocation("/difundir"))).toBe("/difundir");
    expect(parseLocation("/no-existe").notFound).toBe(true);
    expect(parseLocation("/categoria/a/b").notFound).toBe(true);
  });

  it("entiende los enlaces antiguos", () => {
    expect(parseLocation("/", "?shared=B01").product).toBe("B01");
    expect(parseLocation("/", "", "#product-B02").product).toBe("B02");
    expect(parseLocation("/", "?view=top").view).toBe("top");
    expect(parseLocation("/", "?cat=Electronica").cat).toBe("Electronica");
    expect(parseLocation("/", "?view=hackeo&page=-4")).toEqual(makeRoute());
  });
});

describe("buildUrl", () => {
  it("genera URLs limpias", () => {
    expect(buildUrl(makeRoute())).toBe("/");
    expect(buildUrl(makeRoute({ view: "top" }))).toBe("/top");
    expect(buildUrl(makeRoute({ cat: "Hogar/Cocina", page: 2 }))).toBe(
      "/categoria/hogar-cocina?page=2",
    );
    expect(buildUrl(makeRoute({ q: "luz solar", cat: "Jardín" }))).toBe(
      "/buscar?q=luz+solar&cat=jardin",
    );
    expect(buildUrl(makeRoute({ legal: "cookies" }))).toBe("/cookies");
  });

  it("es el inverso de parseLocation", () => {
    for (const route of [
      makeRoute({ q: "auriculares", price: "20-50", page: 2 }),
      makeRoute({ view: "new", sort: "price-asc" }),
      makeRoute({ cat: "coche" }),
    ]) {
      const url = new URL(buildUrl(route), "https://x.es");
      expect(parseLocation(url.pathname, url.search)).toEqual(route);
    }
  });

  it("convierte los enlaces antiguos en URLs nuevas", () => {
    const old = parseLocation("/", "?cat=Hogar/Cocina&page=2");
    expect(buildUrl(old)).toBe("/categoria/hogar-cocina?page=2");
  });

  it("construye la URL de un producto con su nombre", () => {
    expect(productPath({ id: "B0X~2", shortTitle: "Reloj Niños 4G" })).toBe(
      "/producto/B0X~2/reloj-ninos-4g",
    );
  });
});
