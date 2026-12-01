import { describe, expect, it } from "vitest";
import {
  buildSearchTokens,
  editDistance,
  parseQuery,
  searchCatalog,
  stem,
} from "./search.js";

const product = (id, title, category = "Electrónica", appeal = 0) => ({
  id,
  title,
  category,
  appeal,
  tokens: buildSearchTokens(title, category),
});

const products = [
  product("cam", "Cámara Trasera Coche Inalámbrica Solar", "Coche"),
  product("dash", "Grabadora para coche con cámara 4K", "Coche"),
  product("ear", "Auriculares Bluetooth Deportivos"),
  product("adp", "Adaptador Bluetooth para auriculares de avión"),
  product("lamp", "12 Luces Solares de Jardín", "Luces"),
  product("watch", "Reloj Inteligente Niños con GPS", "Niños/Bebe"),
  product("usbc", "Cargador USB-C 45W"),
];

const search = (q) => searchCatalog(products, q).results.map((p) => p.id);

describe("stem", () => {
  it.each([
    ["auriculares", "auricular"],
    ["auricular", "auricular"],
    ["luces", "luz"],
    ["luz", "luz"],
    ["relojes", "reloj"],
    ["camaras", "camara"],
    ["coches", "coche"],
    ["coche", "coche"],
  ])("%s → %s", (word, expected) => {
    expect(stem(word)).toBe(expected);
  });
});

describe("parseQuery", () => {
  it("quita palabras vacías salvo que sean lo único que hay", () => {
    expect(parseQuery("Funda para el móvil")).toEqual(["funda", "movil"]);
    expect(parseQuery("de")).toEqual(["de"]);
  });
});

describe("searchCatalog", () => {
  it("encuentra varias palabras en cualquier orden", () => {
    expect(search("cámara coche")).toEqual(expect.arrayContaining(["cam", "dash"]));
    expect(search("coche camara")).toHaveLength(2);
    expect(search("reloj niño")).toEqual(["watch"]);
  });

  it("ignora tildes, mayúsculas y plurales", () => {
    expect(search("LUZ SOLAR")).toEqual(["lamp"]);
    expect(search("auricular")).toContain("ear");
  });

  it("encuentra mientras se escribe (prefijos)", () => {
    expect(search("auric")).toEqual(expect.arrayContaining(["ear", "adp"]));
  });

  it("prioriza los productos cuyo título empieza por lo buscado", () => {
    expect(search("auriculares")[0]).toBe("ear");
  });

  it("entiende sinónimos habituales", () => {
    expect(search("cascos")).toContain("ear");
  });

  it("separa palabras con guion (USB-C)", () => {
    expect(search("cargador usb c")).toEqual(["usbc"]);
  });

  it("busca también en la categoría", () => {
    expect(search("luces")).toEqual(["lamp"]);
  });

  it("corrige erratas cuando no hay resultados exactos", () => {
    const res = searchCatalog(products, "auriculres bluetoth");
    expect(res.results.map((p) => p.id)).toContain("ear");
    expect(res.correctedQuery).toBe("auriculares bluetooth");
  });

  it("no inventa resultados para palabras sin parecido", () => {
    expect(searchCatalog(products, "zzzzzz")).toEqual({
      results: [],
      correctedQuery: null,
      partial: false,
    });
  });

  it("sin coincidencias completas, muestra las parciales (más palabras primero)", () => {
    const res = searchCatalog(products, "cargador zzzzzz");
    expect(res.partial).toBe(true);
    expect(res.results[0].id).toBe("usbc");
  });

  it("devuelve todo el catálogo con una consulta vacía", () => {
    expect(searchCatalog(products, "  ").results).toBe(products);
  });
});

describe("editDistance", () => {
  it("cuenta inserciones, borrados y sustituciones", () => {
    expect(editDistance("auriculr", "auricular")).toBe(1);
    expect(editDistance("auriculres", "auricular")).toBe(3);
    expect(editDistance("camara", "camara")).toBe(0);
    expect(editDistance("abc", "xyzxyz", 2)).toBe(3);
  });
});
