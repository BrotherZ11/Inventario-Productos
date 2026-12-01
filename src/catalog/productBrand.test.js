import { describe, expect, it } from "vitest";
import { assignBrands, firstWord, getBrands, looksLikeBrand } from "./productBrand.js";

const make = (title, extra = {}) => ({ title, ...extra });
const brandsOf = (titles) =>
  assignBrands(titles.map((t) => make(t))).map((p) => p.brandName);

describe("firstWord", () => {
  it("quita signos y símbolos de marca registrada", () => {
    expect(firstWord("LCLCTEK® Cargador")).toBe("LCLCTEK");
    expect(firstWord("  XEGA, cargador")).toBe("XEGA");
  });
});

describe("looksLikeBrand", () => {
  it("acepta nombres de fabricante", () => {
    expect(looksLikeBrand("CRESSI")).toBe(true);
    expect(looksLikeBrand("ieGeek")).toBe(true);
    expect(looksLikeBrand("Hikity")).toBe(true);
    expect(looksLikeBrand("7JI")).toBe(true);
  });

  it("rechaza cantidades, siglas y palabras comunes", () => {
    for (const w of ["2", "4+64G", "100W", "LED", "USB", "Soporte", "Mini", "Kit"]) {
      expect(looksLikeBrand(w)).toBe(false);
    }
  });

  it("rechaza palabras en español aunque no estén en la lista", () => {
    expect(looksLikeBrand("Atomizador")).toBe(false);
    expect(looksLikeBrand("Cortacésped")).toBe(false);
    expect(looksLikeBrand("Pestillo")).toBe(false);
  });

  it("rechaza palabras que aparecen mucho en medio de otros títulos", () => {
    expect(looksLikeBrand("Grifo", { inside: 37, atStart: 3 })).toBe(false);
    expect(looksLikeBrand("Ottocast", { inside: 5, atStart: 20 })).toBe(true);
  });
});

describe("assignBrands", () => {
  it("usa la primera palabra del título como marca", () => {
    expect(
      brandsOf([
        "Ctronics Cámara de vigilancia exterior",
        "Soporte de móvil para coche",
        "2 Piezas Luz LED",
      ]),
    ).toEqual(["Ctronics", null, null]);
  });

  it("prefiere las marcas conocidas y las franquicias del principio", () => {
    expect(
      brandsOf([
        "Cepillo Eléctrico Oral-B Pro 3",
        "Real Madrid Cepillo de dientes infantil",
        "Kit de colorear FC Barcelona",
        "BIC Kids Kit de colorear FC Barcelona",
        "BARCELONA Mochila escolar",
      ]),
    ).toEqual(["Oral-B", "Real Madrid", "FC Barcelona", "BIC", "FC Barcelona"]);
  });

  it("unifica las variantes de una marca", () => {
    const products = assignBrands([
      make("OTTOCAST Adaptador CarPlay"),
      make("OTTOCAST Caja Android"),
      make("Ottocast Mini adaptador"),
    ]);
    expect(new Set(products.map((p) => p.brandName))).toEqual(new Set(["Ottocast"]));
    expect(products[0].brandSlug).toBe("ottocast");
  });

  it("encuentra en medio del título una marca ya conocida", () => {
    const [, second] = brandsOf([
      "ANTELA Enchufe inteligente",
      "Enchufes inalámbricos con mando ANTELA 16 A",
    ]);
    expect(second).toBe("ANTELA");
  });

  it("respeta la columna Marca de la hoja", () => {
    const [p] = assignBrands([make("Soporte para móvil", { manualBrand: "Lamicall" })]);
    expect(p.brandName).toBe("Lamicall");
  });
});

describe("getBrands", () => {
  it("cuenta los productos de cada marca, de más a menos", () => {
    const products = assignBrands([
      make("XEGA Cargador"),
      make("UGREEN Cable"),
      make("UGREEN Hub"),
      make("Soporte de pared"),
    ]);
    expect(getBrands(products)).toEqual([
      { slug: "ugreen", name: "UGREEN", count: 2 },
      { slug: "xega", name: "XEGA", count: 1 },
    ]);
  });
});
