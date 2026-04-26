export function shouldBypassNextImageOptimization(src: string): boolean {
  try {
    const { hostname } = new URL(src);

    // Supabase Storage: user-generated content (products, logos) — bypass to avoid Vercel optimization billing
    if (hostname.endsWith(".supabase.co")) return true;

    if (hostname === "localhost") return true;
    if (hostname === "127.0.0.1") return true;
    if (hostname === "::1") return true;

    const octets = hostname.split(".").map(Number);

    if (octets.length !== 4 || octets.some(Number.isNaN)) {
      return false;
    }

    const [first, second] = octets;

    if (first === 10) return true;
    if (first === 172 && second >= 16 && second <= 31) return true;
    if (first === 192 && second === 168) return true;

    return false;
  } catch {
    return false;
  }
}
