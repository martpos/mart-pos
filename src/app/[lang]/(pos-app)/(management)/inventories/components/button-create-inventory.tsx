"use client";

import { RHFForm } from "@/components/form/RHFForm";
import { TextField } from "@/components/form/text-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconPlus } from "@tabler/icons-react";
import { z } from "zod";
import { createInventoryAction } from "../actions";
import { useRouter } from "next/navigation";

export function ButtonCreateInventory() {
  const router = useRouter();

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm">
          <IconPlus className="mr-1 h-4 w-4" />
          <span className="hidden md:inline">Crear Inventario</span>
          <span className="lg:hidden">Crear</span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Crear Inventario</DialogTitle>
          <DialogDescription>
            Ingresa el nombre y una descripción breve del inventario.
          </DialogDescription>
        </DialogHeader>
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
          onSubmit={(values) => {
            createInventoryAction(values);
            router.refresh();
          }}
          formKey="create-inventory"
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
              Create
            </Button>
            <DialogClose asChild></DialogClose>
          </div>
        </RHFForm>
      </DialogContent>
    </Dialog>
  );
}
