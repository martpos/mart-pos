import { CurrentPlanCard } from "../_components/current-plan-card";
import { SubscriptionUsageContent } from "./_components/subscription-usage-content";

export default function PageSubscriptionsUsage() {
  return (
    <div className="p-4">
      <CurrentPlanCard />
      <SubscriptionUsageContent />
    </div>
  );
}
