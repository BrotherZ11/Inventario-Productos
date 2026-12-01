import { describe, expect, it } from "vitest";
import {
  CATEGORY_ALL,
  CATEGORY_NEW,
  getCategories,
  getLatest,
  getPageItems,
  paginate,
  selectVisibleProducts,
  sortProducts,
} from "./catalog";

const product = (id, extra = {}) => ({
  id,
  title: `Producto ${id}`,
  category: "Hogar",
  price: null,
  originalPrice: null,
  image: "",
  date: null,
  ...extra,
});

const products = [
  product("a", {
    title: "Lámpara de mesa",
    category: "Hogar",
    price: 30,
    date: new Date(2024, 0, 1),
  }),
  product("b", {
    title: "Cámara",
    category: "Electrónica",
    price: 200,
    date: new Date(2024, 5, 1),
  }),
  product("c", { title: "Silla", category: "Hogar", price: 45 }),
  product("d", {
    title: "Auriculares",
    category: "Electrónica",
    price: 10,
    date: new Date(2023, 0, 1),
  }),
];

const ids = (list) => list.map((p) => p.id);

describe("getCategories", () => {
  it("pone Novedades y Todos primero y ordena el resto", () => {
    expect(getCategories(products)).toEqual([
      CATEGORY_NEW,
      CATEGORY_ALL,
      "Electrónica",
      "Hogar",
    ]);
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

  it("ordena por fecha", () => {
    expect(ids(sortProducts(products, "newest"))).toEqual(["b", "a", "d", "c"]);
    expect(ids(sortProducts(products, "oldest"))).toEqual(["d", "a", "b", "c"]);
  });

  it("sin orden devuelve la misma lista", () => {
    expect(sortProducts(products, "")).toBe(products);
  });
});

describe("selectVisibleProducts", () => {
  it("filtra por categoría", () => {
    expect(ids(selectVisibleProducts({ products, category: "Hogar" }))).toEqual([
      "a",
      "c",
    ]);
  });

  it("Novedades muestra los más recientes", () => {
    expect(
      ids(selectVisibleProducts({ products, category: CATEGORY_NEW, latestCount: 2 })),
    ).toEqual(["b", "a"]);
  });

  it("la búsqueda ignora la categoría, tildes y mayúsculas", () => {
    expect(
      ids(selectVisibleProducts({ products, category: "Electrónica", query: "LAMPARA" })),
    ).toEqual(["a"]);
  });

  it("aplica el filtro de favoritos", () => {
    expect(
      ids(
        selectVisibleProducts({
          products,
          category: CATEGORY_ALL,
          favoriteIds: new Set(["c", "d"]),
        }),
      ),
    ).toEqual(["c", "d"]);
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
