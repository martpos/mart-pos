import ProductList from "./_components/products-list";

export default async function Page() {
  return (
    <div className="p-4 @container/main gap-4 flex h-full flex-col w-full">
      <ProductList />
    </div>
  );
}
