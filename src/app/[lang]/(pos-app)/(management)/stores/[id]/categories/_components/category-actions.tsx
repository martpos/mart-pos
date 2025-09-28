"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function CategoryActions({
  category,
}: {
  category: { id: string; name: string; is_active: boolean };
}) {
  const supabase = createClient();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState(category.name);
  const [loading, setLoading] = useState(false);

  const handleUpdate = async () => {
    if (!name.trim()) return;
    try {
      setLoading(true);
      const { error } = await supabase
        .from("categories")
        .update({ name: name.trim() })
        .eq("id", category.id);

      if (error) throw error;
      setOpen(false);
      router.refresh();
    } catch (err: any) {
      console.error("Error al actualizar categoría:", err.message);
      alert("No se pudo actualizar");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("¿Eliminar esta categoría?")) return;
    try {
      setLoading(true);
      const { error } = await supabase
        .from("categories")
        .delete()
        .eq("id", category.id);

      if (error) throw error;
      router.refresh();
    } catch (err: any) {
      console.error("Error al eliminar categoría:", err.message);
      alert("No se pudo eliminar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {/* Editar */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button size="sm" variant="outline">
            Editar
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar categoría</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <Button onClick={handleUpdate} disabled={loading}>
              {loading ? "Guardando..." : "Actualizar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Eliminar */}
      <Button
        size="sm"
        variant="destructive"
        onClick={handleDelete}
        disabled={loading}
      >
        Eliminar
      </Button>
    </div>
  );
}
