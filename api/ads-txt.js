// /ads.txt: autoriza a Google AdSense a vender anuncios en esta web. Solo
// existe si VITE_ADSENSE_CLIENT está configurado (ca-pub-XXXXXXXXXXXXXXXX).
export function GET() {
  const client = process.env.VITE_ADSENSE_CLIENT ?? "";
  if (!/^ca-pub-\d+$/.test(client)) {
    return new Response("Not found", { status: 404 });
  }
  const publisher = client.replace(/^ca-/, "");
  return new Response(`google.com, ${publisher}, DIRECT, f08c47fec0942fa0\n`, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600, s-maxage=86400",
    },
  });
}

export { GET as HEAD };
