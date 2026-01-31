import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export function CurrentPlanCard() {
  return (
    <>
      <div>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span>Plan Pro</span>
              <Badge>Current Plan</Badge>
              <Badge variant={"outline"}>Active</Badge>
            </CardTitle>
            <CardDescription>
              You are currently on the Pro plan. Upgrade to access more
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
      <div className="py-4">
        <Separator />
      </div>
    </>
  );
}
