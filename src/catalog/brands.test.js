import { describe, expect, it } from "vitest";
import { detectBrand, isHighDemand } from "./brands";

const brand = (title) => detectBrand(title)?.name ?? null;

describe("detectBrand", () => {
  it("reconoce la marca del fabricante al principio del título", () => {
    expect(brand("LEGO Minecraft Minibiomas de Juguete")).toBe("LEGO");
    expect(brand("Bosch Professional Detector de Voltaje")).toBe("Bosch");
    expect(brand("HUAWEI Tablet Matepad T10")).toBe("Huawei");
  });

  it("no confunde accesorios «compatibles con» con productos de la marca", () => {
    expect(brand("Funda compatible con iPhone 15 de silicona")).toBeNull();
    expect(brand("Soporte para Samsung Galaxy")).toBeNull();
    expect(
      brand("WOLFANG Reproductor DVD para TV (No Compatible con BLU-Ray/Discos Disney)"),
    ).toBeNull();
  });

  it("reconoce franquicias aunque no vayan al principio", () => {
    expect(brand("BIC Kids Kit de Colorear FC BARCELONA")).toBe("FC Barcelona");
    expect(detectBrand("Mattel Disney Pixar Toy Story")).toMatchObject({
      name: "Mattel",
      tier: 1,
      mega: true,
    });
  });

  it("distingue niveles: marcas muy famosas, conocidas y de sector", () => {
    expect(detectBrand("Real Madrid Cepillo de dientes")).toMatchObject({ mega: true });
    expect(detectBrand("UGREEN Cargador 65W")).toEqual({ name: "UGREEN", tier: 1 });
    expect(detectBrand("Amazon Basics Botellero")).toEqual({
      name: "Amazon Basics",
      tier: 2,
    });
    expect(detectBrand("CRESSI Máscara de snorkel")).toEqual({ name: "Cressi", tier: 2 });
  });

  it("ignora marcas que también son palabras comunes si no van primero", () => {
    expect(brand("Disfraz de Ninja para niños")).toBeNull();
    expect(brand("Peluche Puma gigante")).toBeNull();
    expect(brand("Ninja Freidora de aire")).toBe("Ninja");
  });

  it("no inventa marcas", () => {
    expect(brand("Lámpara de mesa LED regulable")).toBeNull();
  });
});

describe("isHighDemand", () => {
  it("detecta tipos de producto muy buscados", () => {
    expect(isHighDemand("Auriculares Bluetooth inalámbricos")).toBe(true);
    expect(isHighDemand("Power Bank 10000mAh")).toBe(true);
    expect(isHighDemand("Maceta de cerámica")).toBe(false);
  });
});
