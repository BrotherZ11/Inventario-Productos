import { describe, expect, it } from "vitest";
import { getFeaturedBrands, getHomeSections } from "./homeSections.js";

let n = 0;
const product = (extra = {}) => {
  n += 1;
  return {
    id: `p${n}`,
    title: `Producto ${n}`,
    shortTitle: `Producto ${n}`,
    category: `Cat ${n % 5}`,
    price: 10 + (n % 40),
    originalPrice: 60,
    discount: 25,
    image: "https://example.com/x.jpg",
    date: new Date(2026, 0, 1 + n),
    appeal: n % 17,
    featured: false,
    brand: null,
    brandName: `Marca ${n % 23}`,
    brandSlug: `marca-${n % 23}`,
    aliases: [],
    ...extra,
  };
};

const products = Array.from({ length: 300 }, () => product());
const { sections } = getHomeSections(products, [], [], 12);

describe("getHomeSections", () => {
  it("no repite productos entre el hero y los carruseles", () => {
    const all = [
      ...sections.top,
      ...sections.showcase,
      ...sections.budget,
      ...sections.latest,
    ].map((p) => p.id);
    expect(new Set(all).size).toBe(all.length);
  });

  it("«Por menos de 20 €» solo tiene productos baratos y de marcas distintas", () => {
    expect(sections.budget.length).toBe(12);
    expect(sections.budget.every((p) => p.price < 20)).toBe(true);
    const brands = sections.budget.map((p) => p.brandName);
    expect(new Set(brands).size).toBe(brands.length);
  });

  it("Novedades sale de los productos más recientes", () => {
    const newest = [...products].sort((a, b) => b.date - a.date).slice(0, 48);
    const ids = new Set(newest.map((p) => p.id));
    expect(sections.latest.length).toBeGreaterThan(0);
    expect(sections.latest.every((p) => ids.has(p.id))).toBe(true);
  });
});

describe("getFeaturedBrands", () => {
  it("pone delante las marcas conocidas y descarta las de un solo producto", () => {
    const list = [
      { slug: "cressi", name: "Cressi", count: 29 },
      { slug: "bosch", name: "Bosch", count: 2 },
      { slug: "lego", name: "LEGO", count: 1 },
      { slug: "xyz", name: "XYZ", count: 2 },
    ];
    const items = [
      { brand: { name: "Bosch", tier: 1, mega: true }, brandSlug: "bosch" },
      { brand: { name: "LEGO", tier: 1, mega: true }, brandSlug: "lego" },
    ];
    expect(getFeaturedBrands(items, list).map((b) => b.slug)).toEqual([
      "bosch",
      "cressi",
    ]);
  });
});
