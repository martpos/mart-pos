import { SiteHeader } from "@/components/site-header";
import { SidebarInset } from "@/components/ui/sidebar";
import { getBusinessInventories } from "./actions";
import { DataTableInventories } from "./components/data-tabler-inventories";

export default async function page() {
  const { data } = await getBusinessInventories({});

  return (
    <SidebarInset>
      <SiteHeader>Inventarios</SiteHeader>
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <DataTableInventories
              data={
                data?.map((inv) => {
                  return {
                    business_id: inv.business_id,
                    name: inv.name,
                    description: inv.description,
                    created_at: inv.created_at,
                    updated_at: inv.updated_at,
                    id: inv.id,
                  };
                }) || []
              }
            />
          </div>
        </div>
      </div>
    </SidebarInset>
  );
}
