import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const { data } = await supabase.from("business").select("*").single();

  if (data === null) {
    return children;
  }

  return redirect("/dashboard");
}
