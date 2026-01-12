import { createServer } from "@/lib/supabase/server";
import { ProgressProvider } from "@/providers/business-progress-provider";
import { redirect } from "next/navigation";

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const supabase = await createServer();

  const { data, error } = await supabase.rpc("check_user_business_status");

  if (error) {
    return <div>{error.message}</div>;
  }

  if (!data?.has_business && !data?.has_employee) {
    return redirect(`/${lang}/get-started`);
  }

  return <ProgressProvider>{children}</ProgressProvider>;
}
