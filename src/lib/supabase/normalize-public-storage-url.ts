function getPublicSupabaseOrigin() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!rawUrl) return null;

  try {
    return new URL(rawUrl).origin;
  } catch {
    return null;
  }
}

export function normalizePublicStorageUrl(url?: string | null) {
  const value = String(url || "").trim();
  if (!value) return value;

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return value;
  }

  if (
    parsed.hostname !== "127.0.0.1" &&
    parsed.hostname !== "localhost" &&
    parsed.hostname !== "host.docker.internal"
  ) {
    return value;
  }

  const publicOrigin = getPublicSupabaseOrigin();
  if (!publicOrigin) return value;

  try {
    const nextUrl = new URL(value);
    nextUrl.protocol = new URL(publicOrigin).protocol;
    nextUrl.host = new URL(publicOrigin).host;
    return nextUrl.toString();
  } catch {
    return value;
  }
}
