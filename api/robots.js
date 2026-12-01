// /robots.txt con la dirección absoluta del sitemap.
import { getOrigin } from "./_lib/store.js";

export function GET(request) {
  const origin = getOrigin(request);
  const body = `User-agent: *
Allow: /
Disallow: /api/
Disallow: /buscar
Disallow: /favoritos

Sitemap: ${origin}/sitemap.xml
`;
  return new Response(body, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600, s-maxage=86400",
    },
  });
}

export { GET as HEAD };
