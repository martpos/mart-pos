import { DetailedUsageTable } from "@/components/billingsdk/detailed-usage-table";
import { CurrentPlanCard } from "../_components/current-plan-card";

export default function PageSubscriptionsUsage() {
  return (
    <div className="p-4">
      <CurrentPlanCard />
      <DetailedUsageTable
        title="Monthly Resource Consumption"
        description="Track your usage across all plan resources"
        resources={[
          {
            name: "API Requests",
            used: 45210,
            limit: 50000,
            // percentage will be automatically calculated as 90.4%
            unit: "requests",
          },
          {
            name: "File Storage",
            used: 750,
            limit: 1000,
            percentage: 75,
            unit: "GB",
          },
          { name: "Team Seats", used: 8, limit: 5, unit: "seats" }, // percentage will be automatically calculated as 160%
          {
            name: "Bandwidth",
            used: 1850,
            limit: 2000,
            // percentage will be automatically calculated as 92.5%
            unit: "GB",
          },
        ]}
      />
    </div>
  );
}
