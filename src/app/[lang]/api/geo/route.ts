import slug from "slug";

export async function GET(request: Request) {
  const country = request.headers.get("x-vercel-ip-country") ?? "";
  const city: string =
    slug(request.headers.get("x-vercel-ip-city") || "") ?? "";

  return new Response(JSON.stringify({ country, city }), {
    headers: { "Content-Type": "application/json" },
  });
}
