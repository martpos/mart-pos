"use client";

import Link from "next/link";

export function StoreSelector({ stores }: { stores: any[] }) {
  return (
    <div className="p-10 max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-semibold">Selecciona una tienda</h1>

      <div className="space-y-3">
        {stores.map((store) => (
          <Link
            key={store.id}
            href={`/checkout/${store.id}`}
            className="block p-4 border rounded-lg hover:bg-muted transition"
          >
            {store.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
