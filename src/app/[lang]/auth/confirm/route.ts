import { type EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest } from "next/server";

import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { siteConfig } from "@/lib/site-config/site-config-en";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next") ?? "/";

  if (token_hash && type) {
    const supabase = await createServer();

    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash,
      options: {
        redirectTo: encodeURIComponent(next),
      },
    });

    if (!error) {
      redirect(
        `${siteConfig.url}/get-started?next=${encodeURIComponent(next)}`
      );
    }
  }

  redirect("/error");
}
