import { describe, expect, it } from "vitest";
import { buildSearch, makeRoute, parseRoute } from "./route";

describe("parseRoute", () => {
  it("lee la portada sin parámetros", () => {
    expect(parseRoute("")).toEqual(makeRoute());
  });

  it("lee búsqueda, categoría, filtros y página", () => {
    expect(
      parseRoute("?q=auriculares&cat=Electronica&sort=price-asc&price=0-20&page=3"),
    ).toEqual(
      makeRoute({
        q: "auriculares",
        cat: "Electronica",
        sort: "price-asc",
        price: "0-20",
        page: 3,
      }),
    );
  });

  it("ignora vistas y páginas no válidas", () => {
    expect(parseRoute("?view=hackeo&page=-4")).toEqual(makeRoute());
  });

  it("abre productos desde ?shared= y desde el antiguo #product-", () => {
    expect(parseRoute("?shared=B01").product).toBe("B01");
    expect(parseRoute("", "#product-B02").product).toBe("B02");
  });
});

describe("buildSearch", () => {
  it("omite los valores por defecto", () => {
    expect(buildSearch(makeRoute())).toBe("");
    expect(buildSearch(makeRoute({ view: "top" }))).toBe("?view=top");
  });

  it("es el inverso de parseRoute", () => {
    const route = makeRoute({ q: "luz solar", price: "20-50", page: 2, product: "X" });
    expect(parseRoute(buildSearch(route))).toEqual(route);
  });

  it("no guarda la vista si hay búsqueda o categoría", () => {
    expect(buildSearch(makeRoute({ view: "top", cat: "Coche" }))).toBe("?cat=Coche");
  });
});
