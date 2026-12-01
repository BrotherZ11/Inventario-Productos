import { useCallback } from "react";
import useLocalStorage from "./useLocalStorage";
import { disableGoogleAutoSelect } from "../lib/googleIdentity";

/** Usuario con sesión iniciada mediante Google (persistido en el navegador). */
export default function useAuth() {
  const [user, setUser] = useLocalStorage("current_user", null);

  const login = useCallback((nextUser) => setUser(nextUser), [setUser]);

  const logout = useCallback(() => {
    disableGoogleAutoSelect();
    setUser(null);
  }, [setUser]);

  return { user, login, logout };
}
