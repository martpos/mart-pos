import { createServer } from "@/lib/supabase/server";
import CreateCategoryButton from "./_components/create-category-button";
import CategoryActions from "./_components/category-actions";

export default async function CategoriesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabase = await createServer();
  const { id: store_id } = await params;

  const { data: categories, error } = await supabase
    .from("categories")
    .select("id, name, is_active, created_at")
    .eq("store_id", store_id)
    .order("created_at", { ascending: false });

  console.log(categories);

  if (error) {
    console.error(error);
    return (
      <div className="p-6">
        <h1 className="text-xl font-semibold">Categorías</h1>
        <p className="text-red-500 mt-2">Error cargando categorías</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Categorías</h1>
        <CreateCategoryButton storeId={store_id} />
      </div>

      {categories && categories.length > 0 ? (
        <ul className="divide-y divide-gray-200 border rounded-md">
          {categories.map((cat) => (
            <li
              key={cat.id}
              className="flex items-center justify-between px-4 py-2"
            >
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">{cat.name}</span>
                <span
                  className={`text-xs ${
                    cat.is_active ? "text-green-600" : "text-gray-400"
                  }`}
                >
                  {cat.is_active ? "Activa" : "Inactiva"}
                </span>
              </div>
              <CategoryActions category={cat} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-500">No hay categorías aún.</p>
      )}
    </div>
  );
}
