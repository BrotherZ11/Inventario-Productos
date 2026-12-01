import { useCallback, useMemo } from "react";
import useLocalStorage from "./useLocalStorage";

const NO_FAVORITES = [];

/** Favoritos guardados por usuario (o anónimos si no hay sesión). */
export default function useFavorites(user) {
  const key = user?.sub ? `favorites_${user.sub}` : "favorites_anon";
  const [stored, setStored] = useLocalStorage(key, NO_FAVORITES);

  const favoriteIds = useMemo(
    () => new Set(Array.isArray(stored) ? stored.map(String) : []),
    [stored],
  );

  /**
   * Añade o quita un producto. `aliases` son otros ids del mismo producto
   * (filas agrupadas): si el favorito se guardó con uno de ellos, también
   * se reconoce y se quita.
   */
  const toggleFavorite = useCallback(
    (id, aliases = []) => {
      const ids = [String(id), ...aliases.map(String)];
      setStored((prev) => {
        const list = Array.isArray(prev) ? prev.map(String) : [];
        return list.some((x) => ids.includes(x))
          ? list.filter((x) => !ids.includes(x))
          : [...list, ids[0]];
      });
    },
    [setStored],
  );

  return { favoriteIds, toggleFavorite };
}
