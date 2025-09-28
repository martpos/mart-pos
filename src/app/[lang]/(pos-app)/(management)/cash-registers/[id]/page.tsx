import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PinForm, RegisterForm } from "./components/update-cash-registers";

export default async function CashRegisterPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createClient();

  const { data: register, error } = await supabase
    .from("cash_registers")
    .select("id, name, is_active, created_at, updated_at")
    .eq("id", params.id)
    .single();

  if (error || !register) {
    redirect("/cash-registers");
  }

  return (
    <div className="h-full w-full space-y-6 p-4 py-6 md:px-16 md:py-10">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-2">
          <Link href="/cash-registers">← Volver a cajas registradoras</Link>
        </Button>
      </div>

      {/* Formularios */}
      <RegisterForm register={register} />
      <PinForm registerId={register.id} />
    </div>
  );
}
