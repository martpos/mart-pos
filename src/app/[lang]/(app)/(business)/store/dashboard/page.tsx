import POSHeader from "@/components/pos/pos-header";
import { ChartAreaInteractive } from "./_components/chart-area-interactive";
import { SectionCards } from "./_components/section-cards";

export default function page() {
  return (
    <>
      <div className="sticky top-0">
        <POSHeader
          buttons={[
            {
              title: "Go to sell",
              icon: "IconShoppingCart",
              isPrimary: true,
              href: "/sell",
            },
          ]}
        />
      </div>
      <div className="@container/main flex flex-col gap-2">
        <div className="flex flex-col gap-4 p-4">
          <SectionCards />
          <ChartAreaInteractive />
          <span className="flex justify-center items-center text-center text-sm text-muted-foreground w-full">
            More metrics will be available here soon.
          </span>
        </div>
      </div>
    </>
  );
}
