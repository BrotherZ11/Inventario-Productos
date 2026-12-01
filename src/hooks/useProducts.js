import { useCallback, useEffect, useState } from "react";
import { SHEET_ID, SHEET_NAME } from "../config";
import { fetchSheetRows } from "../lib/googleSheets";
import { rowsToProducts } from "../catalog/productMapper";

/** Descarga y normaliza los productos disponibles de la hoja de cálculo. */
export default function useProducts() {
  const [state, setState] = useState({
    status: "loading",
    products: [],
    error: null,
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchSheetRows(SHEET_ID, SHEET_NAME, { signal: controller.signal })
      .then((rows) => {
        setState({ status: "success", products: rowsToProducts(rows), error: null });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.error("Error al cargar los productos:", error);
        setState({ status: "error", products: [], error });
      });

    return () => controller.abort();
  }, [attempt]);

  const reload = useCallback(() => {
    setState((s) => ({ ...s, status: "loading", error: null }));
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, reload };
}
