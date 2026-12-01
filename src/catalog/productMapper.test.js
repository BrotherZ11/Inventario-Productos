import { describe, expect, it } from "vitest";
import {
  isAvailable,
  rowToProduct,
  rowsToProducts,
  UNCATEGORIZED,
} from "./productMapper";

const row = (extra = {}) => ({
  ASIN: "B0001",
  Name: "Lámpara",
  Categoria: "Hogar",
  "Precio Venta": "12,50",
  "Consideration Amount": 20,
  Foto: "https://example.com/a.jpg",
  Disponible: "Si",
  "Order Date": "Date(2024,0,15)",
  ...extra,
});

describe("isAvailable", () => {
  it.each(["si", "Sí", " SI ", true])("%j está disponible", (v) => {
    expect(isAvailable(v)).toBe(true);
  });

  it.each(["no", "", null, false, "vendido"])("%j no está disponible", (v) => {
    expect(isAvailable(v)).toBe(false);
  });
});

describe("rowToProduct", () => {
  it("mapea y normaliza las columnas", () => {
    const p = rowToProduct(row());
    expect(p).toMatchObject({
      id: "B0001",
      title: "Lámpara",
      category: "Hogar",
      price: 12.5,
      originalPrice: 20,
      image: "https://example.com/a.jpg",
    });
    expect(p.date.getFullYear()).toBe(2024);
  });

  it("aplica valores por defecto", () => {
    const p = rowToProduct({ Disponible: "si" }, 7);
    expect(p).toMatchObject({
      id: "row-7",
      title: "Producto",
      category: UNCATEGORIZED,
      price: null,
      date: null,
    });
  });
});

describe("rowsToProducts", () => {
  it("descarta los no disponibles conservando el índice original para el id", () => {
    const rows = [
      row({ Disponible: "no", ASIN: "X" }),
      row({ ASIN: "" }),
      row({ ASIN: "B2" }),
    ];
    expect(rowsToProducts(rows).map((p) => p.id)).toEqual(["row-1", "B2"]);
  });
});

describe("rowsToProducts con datos inconsistentes", () => {
  it("unifica categorías que solo difieren en tildes o mayúsculas", () => {
    const rows = [
      row({ ASIN: "1", Categoria: "Decoración" }),
      row({ ASIN: "2", Categoria: "Decoracion" }),
      row({ ASIN: "3", Categoria: "Decoracion" }),
      row({ ASIN: "4", Categoria: "decoracion " }),
    ];
    expect(new Set(rowsToProducts(rows).map((p) => p.category))).toEqual(
      new Set(["Decoracion"]),
    );
  });

  it("hace únicos los ASIN repetidos conservando el primero", () => {
    const rows = [row({ ASIN: "A" }), row({ ASIN: "A" }), row({ ASIN: "A" })];
    expect(rowsToProducts(rows).map((p) => p.id)).toEqual(["A", "A~2", "A~3"]);
  });

  it("trata un precio 0 como sin precio", () => {
    const p = rowToProduct(row({ "Precio Venta": 0, "Consideration Amount": 0 }));
    expect(p.price).toBeNull();
    expect(p.originalPrice).toBeNull();
  });

  it("precalcula el texto de búsqueda", () => {
    expect(rowToProduct(row({ Name: "Cámara Ñ" })).searchText).toBe("camara n");
  });
});
