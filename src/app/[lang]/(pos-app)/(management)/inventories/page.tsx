import { SiteHeader } from "@/components/site-header";
import { SidebarInset } from "@/components/ui/sidebar";
import { getBusinessInventories } from "./actions";
import { DataTableInventories } from "./components/data-tabler-inventories";

export default async function page() {
  const { data } = await getBusinessInventories({});

  return (
    <SidebarInset>
      <SiteHeader>Inventarios</SiteHeader>
      <div className="h-full w-full p-4 py-6 md:px-16 md:py-10">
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
    </SidebarInset>
  );
}
