"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { IconLoader } from "@tabler/icons-react";
import { toast } from "sonner";

export function CreateStoreDialog({
  businessId,
  country,
  currency,
}: {
  businessId: string;
  country: string;
  currency: string;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");

  const supabase = createClient();

  async function handleCreate() {
    if (!name.trim()) {
      toast.error("Debes ingresar un nombre para la tienda.");
      return;
    }

    try {
      setLoading(true);

      const { error } = await supabase.rpc("create_store", {
        p_business_id: businessId,
        p_store_name: name,
        p_country: country,
        p_currency_code: currency,
      });

      if (error) {
        toast.error("Error al crear tienda", {
          description: error.message,
        });
        return;
      }

      toast.success("Tienda creada con éxito 🎉", {
        description: `Se creó la tienda ${name}`,
      });

      setName("");
      setOpen(false);
    } catch (err: any) {
      toast.error("Error inesperado", {
        description: err.message,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Create new store</Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a new Store</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label htmlFor="name">Store name</Label>
            <Input
              id="name"
              placeholder="Ej. Sucursal Principal"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button onClick={handleCreate} disabled={loading}>
            {loading && <IconLoader className="w-4 h-4 animate-spin mr-2" />}
            {loading ? "Creating..." : "Create Store"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
