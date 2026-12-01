import { EmptyState } from "../components/ui/States";
import useNavigation from "../hooks/useNavigation";
import { makeRoute } from "../lib/route";
import { SearchIcon } from "../components/ui/icons";

export default function NotFoundPage() {
  const { navigate } = useNavigation();
  return (
    <div className="pt-6">
      <h1 className="sr-only">Página no encontrada</h1>
      <EmptyState
        icon={SearchIcon}
        title="Esta página no existe"
        description="Puede que el enlace esté mal escrito o que la página se haya movido. Usa el buscador o vuelve a la portada."
        action={{ label: "Ir a la portada", onClick: () => navigate(makeRoute()) }}
      />
    </div>
  );
}
