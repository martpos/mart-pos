"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function CreateCategoryButton({ storeId }: { storeId: string }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  const handleCreate = async () => {
    if (!name.trim()) return;

    try {
      setLoading(true);
      const { error } = await supabase.from("categories").insert({
        store_id: storeId,
        name: name.trim(),
      });

      if (error) throw error;

      setName("");
      setOpen(false);
      router.refresh(); // refresca lista de categorías en server component
    } catch (err: any) {
      console.error("Error creando categoría:", err.message);
      alert("No se pudo crear la categoría");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">Nueva categoría</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Crear categoría</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="name">Nombre</Label>
            <Input
              id="name"
              placeholder="Ej. General"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <Button onClick={handleCreate} disabled={loading}>
            {loading ? "Guardando..." : "Crear"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
