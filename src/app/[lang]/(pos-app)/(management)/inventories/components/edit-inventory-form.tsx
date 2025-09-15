"use client";

import { Button } from "@/components/ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { RHFForm } from "@/components/form/RHFForm";
import { TextField } from "@/components/form/text-field";
import { updateInventoryAction } from "../actions";

export function EditInventoryForm({
  inventory_id,
  description,
  name,
}: {
  inventory_id: string;
  name: string;
  description?: string;
}) {
  const router = useRouter();
  return (
    <RHFForm
      defaultValues={{
        name,
        description,
      }}
      resolver={zodResolver(
        z.object({
          name: z
            .string({ required_error: "Escribe el nombre" })
            .trim()
            .min(2, "El nombre debe tener al menos 2 caracteres")
            .max(80, "Máximo 80 caracteres"),
          description: z.string().trim().optional(),
        })
      )}
      onSubmit={async (values) => {
        await updateInventoryAction(inventory_id, values);
        router.refresh();
      }}
      formKey="edit-inventory"
    >
      <div className="flex flex-col gap-5">
        <TextField
          name="name"
          label="Name"
          placeholder="Escribe el nombre"
          hint="Nombre del inventario"
        />
        <TextField
          name="description"
          label="Description"
          placeholder="Escribe una descripción breve"
          hint="Descripción del inventario"
        />
        <Button size={"sm"} className="w-fit" type="submit">
          Save
        </Button>
      </div>
    </RHFForm>
  );
}
