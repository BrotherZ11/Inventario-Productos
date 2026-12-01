// Middleware de Vercel (se ejecuta antes que los archivos estáticos).
//
// La portada existe como archivo (index.html), así que las reglas "rewrites"
// de vercel.json no se le aplican. Aquí se envía a api/page, que la sirve con
// los metadatos al día (descuento máximo) y un resumen en HTML con los
// productos destacados y las categorías, visible para buscadores sin ejecutar
// JavaScript. Los enlaces antiguos (/?shared=ID) muestran además la vista
// previa del producto al compartirlos.
import { rewrite } from "@vercel/functions/middleware";

export const config = { matcher: "/" };

export default function middleware(request) {
  const url = new URL(request.url);
  const destination = new URL("/api/page", url);
  for (const [key, value] of url.searchParams)
    destination.searchParams.append(key, value);
  destination.searchParams.set("path", "");
  return rewrite(destination);
}
