import { geolocation } from "@vercel/functions";
import slug from "slug";

export async function GET(request: Request) {
  const { country, city: rawCity } = geolocation(request);
  const countryCode = country ?? "";
  const citySlug = rawCity ? slug(rawCity) : "";

  return new Response(
    JSON.stringify({ country: countryCode, city: citySlug }),
    {
      headers: { "Content-Type": "application/json" },
    }
  );
}
