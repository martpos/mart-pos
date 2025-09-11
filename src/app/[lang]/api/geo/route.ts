import slug from "slug";

export async function GET(request: Request) {
  const country = request.headers.get("x-vercel-ip-country") ?? "";
  const rawCity = request.headers.get("x-vercel-ip-city") ?? "";
  const city = rawCity ? slug(rawCity) : "";

  return new Response(JSON.stringify({ country, city }), {
    headers: { "Content-Type": "application/json" },
  });
}
