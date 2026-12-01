import { describe, expect, it } from "vitest";
import {
  fromPublicCatalog,
  isAvailable,
  isSold,
  makeShortTitle,
  rowToProduct,
  rowsToProducts,
  sanitizeImageUrl,
  toPublicCatalog,
  UNCATEGORIZED,
} from "./productMapper.js";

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
      discount: 38,
      stock: 1,
      featured: false,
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
      row({ ASIN: "", Name: "Uno" }),
      row({ ASIN: "B2", Name: "Dos" }),
    ];
    expect(rowsToProducts(rows).map((p) => p.id)).toEqual(["row-1", "B2"]);
  });
});

describe("productos vendidos", () => {
  it.each(["v", "V", " v ", "Vendido"])("%j está vendido", (v) => {
    expect(isSold(v)).toBe(true);
  });

  it.each(["si", "no", "", null, true])("%j no está vendido", (v) => {
    expect(isSold(v)).toBe(false);
  });

  it("publica los vendidos marcados, detrás de los disponibles", () => {
    const products = rowsToProducts([
      row({ ASIN: "S", Name: "Vendido", Disponible: "V" }),
      row({ ASIN: "A", Name: "Disponible" }),
      row({ ASIN: "N", Name: "Oculto", Disponible: "no" }),
    ]);
    expect(products.map((p) => [p.id, p.sold])).toEqual([
      ["A", false],
      ["S", true],
    ]);
  });

  it("las unidades vendidas no cuentan si quedan disponibles", () => {
    const [p, ...rest] = rowsToProducts([
      row({ ASIN: "B1", Disponible: "v" }),
      row({ ASIN: "B1" }),
      row({ ASIN: "B1" }),
    ]);
    expect(rest).toHaveLength(0);
    expect(p).toMatchObject({ id: "B1", sold: false, stock: 2 });
    expect(p.aliases).toHaveLength(2); // los enlaces a la vendida siguen funcionando
  });

  it("si se han vendido todas las unidades se muestra una vez como vendido", () => {
    const products = rowsToProducts([row({ Disponible: "v" }), row({ Disponible: "v" })]);
    expect(products).toHaveLength(1);
    expect(products[0]).toMatchObject({ sold: true, stock: 1 });
  });
});

describe("rowsToProducts con datos inconsistentes", () => {
  it("unifica categorías que solo difieren en tildes o mayúsculas", () => {
    const rows = [
      row({ ASIN: "1", Name: "a", Categoria: "Decoración" }),
      row({ ASIN: "2", Name: "b", Categoria: "Decoracion" }),
      row({ ASIN: "3", Name: "c", Categoria: "Decoracion" }),
      row({ ASIN: "4", Name: "d", Categoria: "decoracion " }),
    ];
    expect(new Set(rowsToProducts(rows).map((p) => p.category))).toEqual(
      new Set(["Decoración"]),
    );
  });

  it("agrupa filas idénticas como unidades del mismo producto", () => {
    const rows = [row({ ASIN: "A" }), row({ ASIN: "A" }), row({ ASIN: "B" })];
    const products = rowsToProducts(rows);
    expect(products).toHaveLength(1);
    expect(products[0]).toMatchObject({ id: "A", stock: 3, aliases: ["A~2", "B"] });
  });

  it("hace únicos los ASIN repetidos de productos distintos", () => {
    const rows = [
      row({ ASIN: "A", Name: "Uno" }),
      row({ ASIN: "A", Name: "Dos" }),
      row({ ASIN: "A", Name: "Tres" }),
    ];
    expect(rowsToProducts(rows).map((p) => p.id)).toEqual(["A", "A~2", "A~3"]);
  });

  it("trata un precio 0 como sin precio", () => {
    const p = rowToProduct(row({ "Precio Venta": 0, "Consideration Amount": 0 }));
    expect(p.price).toBeNull();
    expect(p.originalPrice).toBeNull();
    expect(p.discount).toBeNull();
  });

  it("descarta fotos que no son URLs", () => {
    expect(rowToProduct(row({ Foto: "CANCELADO" })).image).toBe("");
    expect(rowToProduct(row({ Foto: "no hay" })).image).toBe("");
  });

  it("indexa título y categoría para la búsqueda", () => {
    const p = rowToProduct(row({ Name: "Cámaras Ñ", Categoria: "Electrónica" }));
    expect(p.tokens).toEqual({ title: ["camara", "n"], category: ["electronica"] });
  });

  it("calcula el atractivo comercial de cada producto", () => {
    expect(rowsToProducts([row()])[0].appeal).toBeGreaterThan(0);
  });

  it("respeta la columna opcional Top", () => {
    expect(rowToProduct(row({ Top: "Sí" })).featured).toBe(true);
  });
});

describe("sanitizeImageUrl", () => {
  it.each([
    ["https://m.media-amazon.com/x.jpg", "https://m.media-amazon.com/x.jpg"],
    [" http://a.com/b.png ", "http://a.com/b.png"],
    ["No aparece", ""],
    [null, ""],
  ])("%j → %j", (input, expected) => {
    expect(sanitizeImageUrl(input)).toBe(expected);
  });
});

describe("makeShortTitle", () => {
  it("corta en el primer separador que deje un nombre con sentido", () => {
    expect(
      makeShortTitle(
        "XPLORA X6 Play Gen2 Teléfono Reloj para niños(con SIM) - GPS, cámara, 4G",
      ),
    ).toBe("XPLORA X6 Play Gen2 Teléfono Reloj para niños(con SIM)");
    expect(
      makeShortTitle("NATPOW RGB Focos Led Exterior, Luces Exterior Jardin con Estaca"),
    ).toBe("NATPOW RGB Focos Led Exterior");
  });

  it("deja intactos los títulos cortos", () => {
    expect(makeShortTitle("Lámpara de mesa, blanca")).toBe("Lámpara de mesa, blanca");
  });

  it("recorta por palabras los títulos largos sin separadores", () => {
    const short = makeShortTitle(
      "Robot de piscina con cuatro ciclos de limpieza seleccionables y batería de larga duración para piscinas enterradas",
    );
    expect(short.length).toBeLessThanOrEqual(81);
    expect(short.endsWith("…")).toBe(true);
  });
});

describe("catálogo público", () => {
  const sheet = [
    row({ ASIN: "B1", "Order Number": "406-1234567-1234567", Notas: "privado" }),
    row({ ASIN: "B2", Disponible: "No" }),
    row({ ASIN: "B3", Name: "Altavoz", Disponible: true }),
    row({ ASIN: "B4", Name: "Reloj", Disponible: "v" }),
  ];

  it("solo publica los productos disponibles y los campos que usa la web", () => {
    const catalog = toPublicCatalog(sheet);
    expect(catalog.rows).toHaveLength(3); // dos disponibles y un vendido
    const text = JSON.stringify(catalog);
    expect(text).not.toContain("406-1234567");
    expect(text).not.toContain("privado");
    expect(text).not.toContain("Consideration");
    expect(catalog.fields).not.toContain("featured"); // sin columna «Top»
  });

  it("al reconstruirlo da los mismos productos que la hoja", () => {
    expect(rowsToProducts(fromPublicCatalog(toPublicCatalog(sheet)))).toEqual(
      rowsToProducts(sheet),
    );
  });
});
