import { getActivePlan } from "../actions";
import BillingPlansClient from "./_components/billing-plans-client";

export default async function BillingPage() {
  const { data: activePlan } = await getActivePlan();

  return <BillingPlansClient activePlanData={activePlan} />;
}
