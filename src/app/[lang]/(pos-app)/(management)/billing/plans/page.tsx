import { getActivePlan } from "../actions";
import BillingPlansClient from "./_components/billing-plans-client";

export default async function BillingPage() {
  const { data: activePlan } = await getActivePlan();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Facturación y planes</h1>
      <p className="text-muted-foreground">
        Administra tu suscripción y cambia de plan cuando quieras.
      </p>

      <BillingPlansClient activePlanData={activePlan} />
    </div>
  );
}
