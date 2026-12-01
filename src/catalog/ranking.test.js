import { describe, expect, it } from "vitest";
import { computeAppeal, getTopProducts, looksForeign } from "./ranking.js";

const base = {
  title: "Auriculares inalámbricos",
  category: "Electronica",
  image: "https://example.com/a.jpg",
  price: 30,
  originalPrice: 40,
  date: null,
};

describe("computeAppeal", () => {
  it("penaliza las fichas sin foto o sin precio", () => {
    expect(computeAppeal(base)).toBeGreaterThan(computeAppeal({ ...base, image: "" }));
    expect(computeAppeal(base)).toBeGreaterThan(
      computeAppeal({ ...base, price: null, originalPrice: null }),
    );
  });

  it("prefiere precios de compra por impulso frente a artículos caros", () => {
    const cheap = computeAppeal(base);
    const expensive = computeAppeal({ ...base, price: 600, originalPrice: 800 });
    expect(cheap).toBeGreaterThan(expensive);
  });

  it("premia un descuento mayor", () => {
    expect(computeAppeal({ ...base, originalPrice: 60 })).toBeGreaterThan(
      computeAppeal(base),
    );
  });

  it("premia las marcas conocidas y penaliza los títulos en otro idioma", () => {
    expect(computeAppeal({ ...base, title: "Xiaomi Auriculares" })).toBeGreaterThan(
      computeAppeal(base),
    );
    expect(
      computeAppeal({ ...base, title: "Kopfhörer für Kinder mit Kabel" }),
    ).toBeLessThan(computeAppeal(base));
  });
});

describe("detección de idioma", () => {
  it("detecta títulos en alemán o francés", () => {
    expect(looksForeign("Bidet Handbrause für Toilette")).toBe(true);
    expect(looksForeign("Housse pour voiture")).toBe(true);
    expect(looksForeign("Funda para coche")).toBe(false);
  });
});

describe("getTopProducts", () => {
  const p = (id, extra) => ({ ...base, id, appeal: 10, featured: false, ...extra });

  it("ordena por atractivo y excluye productos sin foto o sin precio", () => {
    const top = getTopProducts(
      [
        p("a", { appeal: 10, title: "A uno" }),
        p("b", { appeal: 30, title: "B dos" }),
        p("c", { appeal: 50, image: "" }),
        p("d", { appeal: 60, price: null }),
      ],
      5,
    );
    expect(top.map((x) => x.id)).toEqual(["b", "a"]);
  });

  it("pone primero las marcas muy famosas, luego las conocidas y luego el resto", () => {
    const top = getTopProducts(
      [
        p("generic", { appeal: 90, title: "Genérico uno" }),
        p("tier2", {
          appeal: 40,
          title: "Cressi gafas",
          brand: { name: "Cressi", tier: 2 },
        }),
        p("mega", {
          appeal: 10,
          title: "LEGO set",
          brand: { name: "LEGO", tier: 1, mega: true },
        }),
        p("tier1", {
          appeal: 20,
          title: "UGREEN cable",
          brand: { name: "UGREEN", tier: 1 },
        }),
      ],
      4,
    );
    expect(top.map((x) => x.id)).toEqual(["mega", "tier1", "tier2", "generic"]);
  });

  it("puede evitar repetir marca en toda la lista", () => {
    const lego = { name: "LEGO", tier: 1, mega: true };
    const top = getTopProducts(
      [
        p("a", { title: "LEGO uno", brand: lego }),
        p("b", { title: "LEGO dos", brand: lego, category: "Juguetes" }),
      ],
      2,
      { brandAcrossCategories: true },
    );
    expect(top.map((x) => x.id)).toEqual(["a"]);
  });

  it("coloca primero los marcados como Top en la hoja", () => {
    const top = getTopProducts(
      [
        p("a", { appeal: 50, title: "A uno" }),
        p("b", { featured: true, title: "B dos" }),
      ],
      2,
    );
    expect(top.map((x) => x.id)).toEqual(["b", "a"]);
  });

  it("da variedad: límite por categoría y sin repetir marca en la misma categoría", () => {
    const top = getTopProducts(
      [
        p("a", { appeal: 50, title: "Acme reloj" }),
        p("b", { appeal: 40, title: "Acme cargador" }),
        p("c", { appeal: 30, title: "Zeta cable" }),
        p("d", { appeal: 20, title: "Omega funda" }),
        p("e", { appeal: 10, title: "Lámpara", category: "Luces" }),
      ],
      4,
      { perCategory: 2 },
    );
    // Intercalado: el mejor de cada categoría primero.
    expect(top.map((x) => x.id)).toEqual(["a", "e", "c"]);
  });
});
