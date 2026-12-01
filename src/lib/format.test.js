import { describe, expect, it } from "vitest";
import {
  formatPrice,
  getDiscountPercent,
  normalizeText,
  parseDate,
  parsePrice,
} from "./format.js";

describe("normalizeText", () => {
  it("quita tildes, pasa a minúsculas y recorta", () => {
    expect(normalizeText("  Cámara ÑANDÚ ")).toBe("camara nandu");
  });

  it("tolera valores vacíos", () => {
    expect(normalizeText(null)).toBe("");
    expect(normalizeText(undefined)).toBe("");
  });
});

describe("parsePrice", () => {
  it.each([
    [12.5, 12.5],
    ["12,50", 12.5],
    ["12.5", 12.5],
    ["1.234,56 €", 1234.56],
    ["1,234.56", 1234.56],
    ["1.234.567", 1234567],
    ["€ 30", 30],
  ])("%j → %j", (input, expected) => {
    expect(parsePrice(input)).toBe(expected);
  });

  it.each([null, undefined, "", "consultar", Number.NaN])(
    "devuelve null para %j",
    (input) => {
      expect(parsePrice(input)).toBeNull();
    },
  );
});

describe("formatPrice", () => {
  it("formatea en euros con locale español", () => {
    expect(formatPrice(12.5)).toMatch(/^12,50\s€$/);
  });

  it("devuelve null si no hay número", () => {
    expect(formatPrice(null)).toBeNull();
  });
});

describe("getDiscountPercent", () => {
  it("calcula el descuento redondeado", () => {
    expect(getDiscountPercent(75, 100)).toBe(25);
  });

  it("devuelve null si no hay rebaja", () => {
    expect(getDiscountPercent(100, 100)).toBeNull();
    expect(getDiscountPercent(120, 100)).toBeNull();
    expect(getDiscountPercent(null, 100)).toBeNull();
  });
});

describe("parseDate", () => {
  const ymd = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()];

  it("entiende el formato gviz Date(y,m,d)", () => {
    expect(ymd(parseDate("Date(2024,0,15)"))).toEqual([2024, 1, 15]);
    expect(parseDate("Date(2024,0,15,10,30,0)").getHours()).toBe(10);
  });

  it("entiende dd/mm/aaaa y variantes", () => {
    expect(ymd(parseDate("15/01/2024"))).toEqual([2024, 1, 15]);
    expect(ymd(parseDate("5-3-24"))).toEqual([2024, 3, 5]);
    expect(ymd(parseDate("05.03.2024 12:00"))).toEqual([2024, 3, 5]);
  });

  it("rechaza fechas imposibles", () => {
    expect(parseDate("31/02/2024")).toBeNull();
  });

  it("entiende ISO y objetos Date", () => {
    expect(parseDate("2024-01-15T00:00:00Z").getUTCDate()).toBe(15);
    const d = new Date(2020, 5, 1);
    expect(parseDate(d)).toBe(d);
  });

  it("entiende números de serie de Sheets", () => {
    const d = parseDate(45306); // 15/01/2024
    expect(d.toISOString().slice(0, 10)).toBe("2024-01-15");
  });

  it.each([null, "", "no es fecha", new Date("x")])("devuelve null para %j", (v) => {
    expect(parseDate(v)).toBeNull();
  });
});
