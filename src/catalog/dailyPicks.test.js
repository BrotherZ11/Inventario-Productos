import { describe, expect, it } from "vitest";
import { dayNumber, getDailyPicks, promoCaption, promoSummary } from "./dailyPicks.js";

const CATEGORIES = ["Hogar", "Electrónica", "Juguetes", "Coche", "Deportes"];

function makeProducts(n, extra = () => ({})) {
  return Array.from({ length: n }, (_, i) => ({
    id: `P${String(i).padStart(3, "0")}`,
    shortTitle: `Producto ${i}`,
    title: `Producto ${i}`,
    category: CATEGORIES[i % CATEGORIES.length],
    brandSlug: `marca-${i % 7}`,
    price: 20 + i,
    originalPrice: 40 + i,
    discount: 30,
    image: "https://example.com/a.jpg",
    date: new Date(2026, 10, 1 + (i % 30)),
    appeal: 100 - i,
    stock: 1,
    sold: false,
    ...extra(i),
  }));
}

const day = (d) => new Date(2026, 11, d, 12);

describe("getDailyPicks", () => {
  const products = makeProducts(60);

  it("da la misma propuesta para el mismo día", () => {
    expect(getDailyPicks(products, day(2))).toEqual(getDailyPicks(products, day(2)));
  });

  it("cambia el chollo y los destacados de un día para otro", () => {
    const a = getDailyPicks(products, day(2));
    const b = getDailyPicks(products, day(3));
    expect(a.deal.id).not.toBe(b.deal.id);
    const ids = (p) => p.featured.map((x) => x.id);
    expect(ids(a).some((id) => ids(b).includes(id))).toBe(false);
  });

  it("no repite productos dentro del día y no incluye vendidos", () => {
    const withSold = makeProducts(60, (i) => ({ sold: i % 2 === 0 }));
    for (let d = 1; d <= 20; d++) {
      const { deal, featured, news } = getDailyPicks(withSold, day(d));
      const all = [deal, ...featured, ...news];
      expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
      expect(all.every((p) => !p.sold)).toBe(true);
    }
  });

  it("los destacados son de categorías distintas", () => {
    const { featured } = getDailyPicks(products, day(5));
    expect(featured).toHaveLength(3);
    expect(new Set(featured.map((p) => p.category)).size).toBe(3);
  });

  it("las novedades son de la última semana", () => {
    const { news } = getDailyPicks(products, day(2));
    expect(news.length).toBeGreaterThan(0);
    for (const p of news) expect(p.date >= new Date(2026, 10, 23)).toBe(true);
  });

  it("sin productos no falla", () => {
    expect(getDailyPicks([], day(2))).toEqual({ deal: null, featured: [], news: [] });
  });
});

describe("textos", () => {
  const [p] = makeProducts(1);

  it("la publicación lleva precio, precio de Amazon y enlace", () => {
    const text = promoCaption(p, "deal", "https://tienda.es/producto/P000");
    expect(text).toContain("CHOLLO DEL DÍA");
    expect(text).toMatch(/\*20,00\s€\*/);
    expect(text).toMatch(/~40,00\s€~ en Amazon \(−30 %\)/);
    expect(text).toContain("Última unidad");
    expect(text.endsWith("https://tienda.es/producto/P000")).toBe(true);
  });

  it("el resumen incluye todos los productos del día", () => {
    const products = makeProducts(30);
    const picks = getDailyPicks(products, day(2));
    const text = promoSummary(picks, day(2), (x) => `/p/${x.id}`, "https://tienda.es/");
    for (const x of [picks.deal, ...picks.news, ...picks.featured]) {
      expect(text).toContain(`/p/${x.id}`);
    }
  });

  it("dayNumber depende solo de la fecha local", () => {
    expect(dayNumber(new Date(2026, 11, 2, 0, 5))).toBe(
      dayNumber(new Date(2026, 11, 2, 23, 55)),
    );
  });
});
