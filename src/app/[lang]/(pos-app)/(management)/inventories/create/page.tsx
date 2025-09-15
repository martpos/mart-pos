"use client";

import { RHFForm } from "@/components/form/RHFForm";
import { TextField } from "@/components/form/text-field";
import { Button } from "@/components/ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { createInventoryAction } from "../actions";

export default function Page() {
  const router = useRouter();

  return (
    <div className="max-w-xl mx-auto mt-10 flex flex-col gap-6">
      {/* Botón para regresar */}
      <Button
        variant="outline"
        size="icon"
        onClick={() => router.push("/inventories")}
      >
        ←
      </Button>
      {/* Encabezado */}
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">Crear Inventario</h1>
        <p className="text-sm text-muted-foreground">
          Completa el formulario para registrar un nuevo inventario en tu
          negocio.
        </p>
      </div>

      {/* Formulario */}
      <RHFForm
        defaultValues={{
          name: "",
          description: "",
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
          await createInventoryAction(values);
          router.push("/inventories");
        }}
        formKey="create-inventory"
      >
        <div className="flex flex-col gap-5">
          <TextField
            name="name"
            label="Nombre"
            placeholder="Escribe el nombre"
            hint="Ejemplo: Inventario principal"
          />

          <TextField
            name="description"
            label="Descripción"
            placeholder="Escribe una descripción breve"
            hint="Ejemplo: Inventario para la tienda principal"
          />

          <Button size="sm" type="submit" className="w-fit">
            Crear Inventario
          </Button>
        </div>
      </RHFForm>
    </div>
  );
}
