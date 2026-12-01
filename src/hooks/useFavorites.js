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

  const toggleFavorite = useCallback(
    (id) => {
      const target = String(id);
      setStored((prev) => {
        const list = Array.isArray(prev) ? prev.map(String) : [];
        return list.includes(target)
          ? list.filter((x) => x !== target)
          : [...list, target];
      });
    },
    [setStored],
  );

  return { favoriteIds, toggleFavorite };
}
