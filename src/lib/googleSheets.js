/**
 * Acceso de solo lectura a una hoja pública de Google Sheets mediante el
 * endpoint de visualización (gviz). La hoja debe estar compartida como
 * "Cualquier persona con el enlace puede ver".
 */

export function buildSheetUrl(sheetId, sheetName) {
  const params = new URLSearchParams({ tqx: "out:json" });
  if (sheetName) params.set("sheet", sheetName);
  return `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq?${params}`;
}

/**
 * Convierte la respuesta de gviz (JSON envuelto en una llamada JS) en un
 * array de objetos `{ [cabecera]: valor }`.
 */
export function parseGvizResponse(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) {
    throw new Error("Respuesta de Google Sheets no válida.");
  }

  const data = JSON.parse(text.slice(start, end + 1));

  if (data.status === "error") {
    const detail = data.errors?.[0]?.detailed_message || data.errors?.[0]?.message;
    throw new Error(`Google Sheets devolvió un error${detail ? `: ${detail}` : "."}`);
  }

  const cols = (data.table?.cols ?? []).map((c) => (c.label || c.id || "").trim());
  const rows = data.table?.rows ?? [];

  return rows.map((row) => {
    const obj = {};
    cols.forEach((col, i) => {
      const cell = row.c?.[i];
      obj[col] = cell?.v ?? "";
    });
    return obj;
  });
}

export async function fetchSheetRows(sheetId, sheetName, { signal } = {}) {
  if (!sheetId) {
    throw new Error("Falta configurar VITE_SHEET_ID.");
  }

  const res = await fetch(buildSheetUrl(sheetId, sheetName), {
    cache: "no-cache",
    signal,
  });
  if (!res.ok) {
    throw new Error(`No se pudo descargar la hoja (HTTP ${res.status}).`);
  }

  return parseGvizResponse(await res.text());
}
