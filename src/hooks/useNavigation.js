import { createContext, useContext } from "react";

/** Acceso a la navegación (ver useRoute) desde cualquier componente. */
export const NavigationContext = createContext(null);

export default function useNavigation() {
  const value = useContext(NavigationContext);
  if (!value) throw new Error("useNavigation debe usarse dentro de NavigationContext");
  return value;
}
