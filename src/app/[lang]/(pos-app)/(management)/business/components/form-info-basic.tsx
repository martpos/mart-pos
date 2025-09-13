"use client";

import React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { COUNTRIES_DATA } from "../libs/options";
import { Button } from "@/components/ui/button";
import { updateBusiness } from "../action";
import { useRouter } from "next/navigation";
import { RHFForm } from "@/components/form/RHFForm";
import { TextField } from "@/components/form/text-field";
import { SelectField } from "@/components/form/select-field";

export function FormInfoBasic({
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
          name: z
            .string({ required_error: "Escribe el nombre" })
            .trim()
            .min(2, "El nombre debe tener al menos 2 caracteres")
            .max(80, "Máximo 80 caracteres"),

          country: z
            .string({ required_error: "Selecciona un país" })
            .trim()
            .min(1, "Selecciona un país"),

          city: z
            .string({ required_error: "Selecciona una ciudad" })
            .trim()
            .min(1, "Selecciona una ciudad"),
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
          name="name"
          label="Nombre comercial"
          placeholder="Supermercado El Progreso"
          hint="Escribe el nombre comercial"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectField
            name="country"
            label="País"
            placeholder="Selecciona país"
            hint="Selecciona país"
            options={() =>
              COUNTRIES_DATA.map((d) => ({
                value: d.country,
                label: d.label_country,
              }))
            }
          />

          <SelectField
            name="city"
            label="Ciudad"
            placeholder="Selecciona ciudad"
            hint="Selecciona ciudad"
            deps={["country"]}
            options={({ values }) => {
              const c = COUNTRIES_DATA.find(
                (x) => x.country === values.country
              );
              return c?.cities ?? [];
            }}
          />
        </div>
        <Button size={"sm"} className="w-fit" type="submit">
          Save
        </Button>
      </div>
    </RHFForm>
  );
}
