"use client";

import { Button } from "@/components/ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { updateBusiness } from "../action";
import { RHFForm } from "@/components/form/RHFForm";
import { TextField } from "@/components/form/text-field";

export function FormContact({
  defaultValues,
}: {
  defaultValues?: Record<string, any>;
}) {
  const router = useRouter();
  return (
    <RHFForm
      formKey="business-step-1"
      defaultValues={defaultValues ?? {}}
      resolver={zodResolver(
        z.object({
          address: z.string().optional(),
          phone: z.string().optional(),
          email: z
            .string()
            .email("Correo inválido")
            .optional()
            .or(z.literal("")),
        })
      )}
      onSubmit={(values) => {
        updateBusiness({
          ...values,
          id: defaultValues?.id,
        });
        router.refresh();
      }}
    >
      <div className="flex flex-col gap-4">
        <TextField
          name="address"
          label="Dirección"
          placeholder="Escribe dirección de tu negocio"
          hint="Dirección de tu negocio"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField
            name="phone"
            label="Teléfono"
            placeholder="Escribe teléfono de tu negocio"
            hint="Teléfono de tu negocio"
          />
          <TextField
            name="email"
            label="Correo"
            type="email"
            placeholder="Correo de tu negocio"
            hint="Correo de tu negocio"
          />
        </div>
        <Button size={"sm"} className="w-fit" type="submit">
          Save
        </Button>
      </div>
    </RHFForm>
  );
}
