import { headers } from "next/headers";
import { getActivePlan } from "../actions";
import BillingPlansClient from "./_components/billing-plans-client";

export default async function BillingPage() {
  const { data: activePlan } = await getActivePlan();
  const country = (await headers()).get("x-vercel-ip-country");

  return (
    <>
      {country?.toString() || "No country"}
      <BillingPlansClient country={country} activePlanData={activePlan} />
    </>
  );
}
