import { type EmailOtpType } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { createServer } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);

  const token_hash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const next = url.searchParams.get("next") ?? "/";

  if (token_hash && type) {
    const supabase = await createServer();

    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash,
    });

    if (!error) {
      // Asegura URL absoluta en PKCE
      const redirectUrl = new URL(next, url.origin);

      return NextResponse.redirect(redirectUrl.toString(), {
        headers: {
          "Cache-Control": "no-store",
        },
      });
    }
  }

  const redirectError = new URL("/error", url.origin);
  return NextResponse.redirect(redirectError.toString());
}
