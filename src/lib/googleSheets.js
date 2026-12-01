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
    throw new Error("Falta configurar SHEET_ID.");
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

/**
 * Convierte la respuesta de la API de Google Sheets (`values`: la primera
 * fila son las cabeceras) en objetos `{ [cabecera]: valor }`, igual que
 * parseGvizResponse.
 */
export function valuesToRows(values = []) {
  const [header = [], ...rows] = values;
  const cols = header.map((h) => String(h ?? "").trim());
  return rows.map((row) => {
    const obj = {};
    cols.forEach((col, i) => {
      obj[col] = row[i] ?? "";
    });
    return obj;
  });
}

/**
 * Lee una hoja PRIVADA con la API de Google Sheets y un token de acceso de
 * una cuenta de servicio (solo en el servidor, ver api/_lib/googleAuth.js).
 */
export async function fetchSheetRowsWithToken(sheetId, sheetName, accessToken) {
  if (!sheetId) throw new Error("Falta configurar SHEET_ID.");
  // Sin nombre de pestaña, "A:ZZ" lee la primera.
  const range = sheetName ? `'${sheetName.replace(/'/g, "''")}'` : "A:ZZ";
  const params = new URLSearchParams({
    valueRenderOption: "UNFORMATTED_VALUE",
    dateTimeRenderOption: "FORMATTED_STRING",
  });
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values/${encodeURIComponent(range)}?${params}`,
    { headers: { authorization: `Bearer ${accessToken}` } },
  );
  if (!res.ok) {
    throw new Error(`No se pudo leer la hoja con la API de Google (HTTP ${res.status}).`);
  }
  const data = await res.json();
  return valuesToRows(data.values);
}
