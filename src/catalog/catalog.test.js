import { describe, expect, it } from "vitest";
import {
  filterByPrice,
  findCategory,
  findProduct,
  getCategories,
  getLatest,
  getPageItems,
  getRelatedProducts,
  getStoreStats,
  paginate,
  selectListing,
  sortProducts,
} from "./catalog.js";
import { buildSearchTokens } from "./search.js";

const product = (id, extra = {}) => {
  const p = {
    id,
    title: `Producto ${id}`,
    category: "Hogar",
    price: null,
    originalPrice: null,
    discount: null,
    image: "https://example.com/x.jpg",
    date: null,
    appeal: 0,
    aliases: [],
    ...extra,
  };
  p.shortTitle ??= p.title;
  p.tokens = buildSearchTokens(p.title, p.category);
  return p;
};

const products = [
  product("a", {
    title: "Lámpara de mesa",
    price: 30,
    discount: 25,
    date: new Date(2024, 0, 1),
    appeal: 10,
  }),
  product("b", {
    title: "Cámara para coche",
    category: "Electrónica",
    price: 200,
    discount: 30,
    date: new Date(2024, 5, 1),
    appeal: 30,
  }),
  product("c", { title: "Silla", price: 45, appeal: 20 }),
  product("d", {
    title: "Auriculares inalámbricos",
    category: "Electrónica",
    price: 10,
    discount: 40,
    date: new Date(2023, 0, 1),
    appeal: 5,
  }),
];

const ids = (list) => list.map((p) => p.id);

describe("getCategories", () => {
  it("devuelve las categorías con su recuento, ordenadas y con Otros al final", () => {
    const list = [...products, product("e", { category: "Otros" })];
    expect(getCategories(list)).toEqual([
      { name: "Electrónica", count: 2 },
      { name: "Hogar", count: 2 },
      { name: "Otros", count: 1 },
    ]);
  });

  it("encuentra una categoría sin importar tildes ni mayúsculas", () => {
    const categories = getCategories(products);
    expect(findCategory(categories, "electronica")).toBe("Electrónica");
    expect(findCategory(categories, "Juguetes")).toBeNull();
  });
});

describe("getLatest", () => {
  it("ordena por fecha descendente e ignora productos sin fecha", () => {
    expect(ids(getLatest(products, 10))).toEqual(["b", "a", "d"]);
    expect(ids(getLatest(products, 1))).toEqual(["b"]);
  });
});

describe("sortProducts", () => {
  it("ordena por precio dejando los nulos al final", () => {
    const list = [...products, product("e")];
    expect(ids(sortProducts(list, "price-asc"))).toEqual(["d", "a", "c", "b", "e"]);
    expect(ids(sortProducts(list, "price-desc"))).toEqual(["b", "c", "a", "d", "e"]);
  });

  it("ordena por descuento y por fecha", () => {
    expect(ids(sortProducts(products, "discount"))).toEqual(["d", "b", "a", "c"]);
    expect(ids(sortProducts(products, "newest"))).toEqual(["b", "a", "d", "c"]);
  });

  it("sin orden devuelve la misma lista", () => {
    expect(sortProducts(products, "")).toBe(products);
  });
});

describe("filterByPrice", () => {
  it("filtra por franja y excluye los productos sin precio", () => {
    const list = [...products, product("e")];
    expect(ids(filterByPrice(list, "0-20"))).toEqual(["d"]);
    expect(ids(filterByPrice(list, "20-50"))).toEqual(["a", "c"]);
    expect(ids(filterByPrice(list, "100-"))).toEqual(["b"]);
    expect(filterByPrice(list, "")).toBe(list);
  });
});

describe("selectListing", () => {
  it("una categoría se ordena por atractivo", () => {
    expect(ids(selectListing({ products, category: "Hogar" }).items)).toEqual(["c", "a"]);
  });

  it("Novedades muestra los más recientes", () => {
    expect(ids(selectListing({ products, view: "new" }).items)).toEqual(["b", "a", "d"]);
  });

  it("la búsqueda es global y la categoría actúa como filtro", () => {
    const all = selectListing({ products, query: "LAMPARA" });
    expect(ids(all.items)).toEqual(["a"]);

    const refined = selectListing({ products, query: "a", category: "Electrónica" });
    expect(refined.items.every((p) => p.category === "Electrónica")).toBe(true);
  });

  it("devuelve las categorías de los resultados para acotar la búsqueda", () => {
    const { facets } = selectListing({ products, query: "camara" });
    expect(facets.categories).toEqual([{ name: "Electrónica", count: 1 }]);
  });

  describe("filtro por marca", () => {
    const branded = [
      product("u1", { brandSlug: "ugreen", brandName: "UGREEN", price: 15 }),
      product("u2", { brandSlug: "ugreen", brandName: "UGREEN", price: 60 }),
      product("x1", { brandSlug: "xega", brandName: "Xega", price: 25 }),
      product("n1", { brandSlug: null, brandName: null, price: 10 }),
    ];

    it("filtra por una o varias marcas", () => {
      expect(ids(selectListing({ products: branded, brands: ["ugreen"] }).items)).toEqual(
        ["u1", "u2"],
      );
      expect(
        ids(selectListing({ products: branded, brands: ["ugreen", "xega"] }).items),
      ).toEqual(["u1", "u2", "x1"]);
    });

    it("cuenta las marcas sin aplicar el propio filtro de marca", () => {
      const { facets } = selectListing({ products: branded, brands: ["xega"] });
      expect(facets.brands).toEqual([
        { slug: "ugreen", name: "UGREEN", count: 2 },
        { slug: "xega", name: "Xega", count: 1 },
      ]);
    });

    it("los recuentos de marca respetan el precio y los de precio la marca", () => {
      const { facets } = selectListing({
        products: branded,
        price: "0-20",
        brands: ["ugreen"],
      });
      expect(facets.brands).toEqual([{ slug: "ugreen", name: "UGREEN", count: 1 }]);
      expect(facets.prices).toMatchObject({ "0-20": 1, "50-100": 1, "20-50": 0 });
    });
  });

  it("combina búsqueda, precio y orden", () => {
    const { items } = selectListing({
      products,
      query: "coche",
      price: "0-20",
    });
    expect(items).toEqual([]);
  });

  it("aplica el filtro de favoritos", () => {
    const { items } = selectListing({
      products,
      view: "favorites",
      favoriteIds: new Set(["c", "d"]),
    });
    expect(ids(items)).toEqual(["c", "d"]);
  });

  it("indica la corrección ortográfica si la búsqueda no tiene resultados exactos", () => {
    const { items, correctedQuery } = selectListing({ products, query: "auriculres" });
    expect(ids(items)).toEqual(["d"]);
    expect(correctedQuery).toBe("auriculares");
  });
});

describe("getRelatedProducts", () => {
  it("propone productos de la misma categoría con palabras en común", () => {
    const list = [
      product("x", { title: "Lámpara de pie LED" }),
      product("y", { title: "Lámpara de mesa LED" }),
      product("z", { title: "Cojín", category: "Textil" }),
    ];
    expect(ids(getRelatedProducts(list, list[0]))).toEqual(["y"]);
  });
});

describe("findProduct", () => {
  it("encuentra un producto por su id o por un id agrupado", () => {
    const list = [product("a", { aliases: ["a~2"] })];
    expect(findProduct(list, "a")?.id).toBe("a");
    expect(findProduct(list, "a~2")?.id).toBe("a");
    expect(findProduct(list, "zzz")).toBeNull();
  });
});

describe("getStoreStats", () => {
  it("calcula las cifras de la tienda", () => {
    expect(getStoreStats(products)).toEqual({
      total: 4,
      categories: 2,
      maxDiscount: 40,
      avgDiscount: 32,
    });
  });
});

describe("paginate", () => {
  const items = Array.from({ length: 45 }, (_, i) => i);

  it("devuelve la página pedida", () => {
    const res = paginate(items, 2, 20);
    expect(res.items[0]).toBe(20);
    expect(res.items).toHaveLength(20);
    expect(res.totalPages).toBe(3);
  });

  it("ajusta páginas fuera de rango", () => {
    expect(paginate(items, 99, 20).page).toBe(3);
    expect(paginate(items, 0, 20).page).toBe(1);
    expect(paginate([], 3, 20)).toEqual({ items: [], page: 1, totalPages: 1 });
  });
});

describe("getPageItems", () => {
  it("muestra todas las páginas si son pocas", () => {
    expect(getPageItems(2, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it("usa elipsis cuando hay muchas", () => {
    expect(getPageItems(5, 10)).toEqual([1, "…", 4, 5, 6, "…", 10]);
    expect(getPageItems(1, 10)).toEqual([1, 2, "…", 10]);
    expect(getPageItems(10, 10)).toEqual([1, "…", 9, 10]);
  });
});

describe("productos vendidos en el catálogo", () => {
  const item = (id, extra = {}) => ({
    id,
    title: `Producto ${id}`,
    shortTitle: `Producto ${id}`,
    category: "Hogar",
    price: 10,
    originalPrice: 20,
    discount: 50,
    image: "https://example.com/a.jpg",
    date: new Date(2024, 0, 1),
    appeal: 10,
    sold: false,
    tokens: { title: ["producto", id.toLowerCase()], category: ["hogar"] },
    ...extra,
  });
  const products = [item("S", { sold: true, appeal: 99 }), item("A"), item("B")];

  it("los vendidos van al final con cualquier orden", () => {
    for (const sort of ["", "discount", "price-asc", "price-desc", "newest"]) {
      const { items } = selectListing({ products, view: "all", sort });
      expect(items.at(-1).id).toBe("S");
    }
  });

  it("no cuentan en las cifras ni salen en novedades ni relacionados", () => {
    expect(getStoreStats(products).total).toBe(2);
    expect(getLatest(products, 10).map((p) => p.id)).not.toContain("S");
    expect(getRelatedProducts(products, item("X")).map((p) => p.id)).toEqual(["A", "B"]);
  });
});
