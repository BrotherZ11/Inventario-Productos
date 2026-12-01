import { describe, expect, it } from "vitest";
import { buildSheetUrl, parseGvizResponse } from "./googleSheets.js";

const wrap = (obj) =>
  `/*O_o*/\ngoogle.visualization.Query.setResponse(${JSON.stringify(obj)});`;

describe("buildSheetUrl", () => {
  it("incluye la pestaña si se indica", () => {
    expect(buildSheetUrl("abc", "Hoja 1")).toBe(
      "https://docs.google.com/spreadsheets/d/abc/gviz/tq?tqx=out%3Ajson&sheet=Hoja+1",
    );
  });

  it("omite la pestaña si está vacía", () => {
    expect(buildSheetUrl("abc", "")).not.toContain("sheet=");
  });
});

describe("parseGvizResponse", () => {
  it("convierte filas en objetos usando las etiquetas de columna", () => {
    const text = wrap({
      status: "ok",
      table: {
        cols: [
          { id: "A", label: "Name" },
          { id: "B", label: "Precio Venta" },
          { id: "C" },
        ],
        rows: [
          { c: [{ v: "Lámpara" }, { v: 12.5 }, null] },
          { c: [{ v: "Mesa" }, null, { v: "x" }] },
        ],
      },
    });

    expect(parseGvizResponse(text)).toEqual([
      { Name: "Lámpara", "Precio Venta": 12.5, C: "" },
      { Name: "Mesa", "Precio Venta": "", C: "x" },
    ]);
  });

  it("lanza un error legible si Google devuelve un error", () => {
    const text = wrap({
      status: "error",
      errors: [{ detailed_message: "Hoja no encontrada" }],
    });
    expect(() => parseGvizResponse(text)).toThrow("Hoja no encontrada");
  });

  it("lanza un error si la respuesta no es JSON", () => {
    expect(() => parseGvizResponse("<html>login</html>")).toThrow();
  });
});
