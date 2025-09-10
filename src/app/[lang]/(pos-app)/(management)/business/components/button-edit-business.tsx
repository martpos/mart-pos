"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Form,
  Formity,
  OnReturn,
  Return,
  ReturnOutput,
  Schema,
} from "@formity/react";
import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { toast } from "sonner";
import { z } from "zod";
import { updateBusiness } from "../action";
import { COUNTRIES_DATA } from "../libs/options";
import { PageShell } from "./page-shell";
import { RHFForm } from "./RHFForm";
import { SelectField } from "./select-field";
import { StepHeader } from "./step-header";
import { StepShell } from "./step-shell";
import { TextField } from "./text-field";

type Values = [
  Form<{
    name: string;
    country: string;
    city: string;
  }>,
  Form<{ address: string; phone: string; email: string }>,
  Return<{
    name: string;
    country: string;
    city: string;
    address: string;
    phone: string;
    email: string;
  }>
];

const SchemaForm: Schema<Values> = [
  {
    form: {
      values: () => ({
        name: ["", []],
        country: ["", []],
        city: ["", []],
      }),
      render: ({ values, onNext }) => (
        <>
          <StepHeader
            step={1}
            total={2}
            title="Información básica del negocio"
            subtitle="Elige un nombre claro y define la moneda principal de tu operación."
          />
          <RHFForm
            formKey="business-step-1"
            defaultValues={values}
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
            onSubmit={onNext}
          >
            <StepShell submitLabel="Siguiente">
              <TextField
                name="name"
                label="Nombre comercial"
                placeholder="Supermercado El Progreso"
                hint="Puedes cambiarlo cuando quieras."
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
            </StepShell>
          </RHFForm>
        </>
      ),
    },
  },
  {
    form: {
      values: () => ({
        address: ["", []],
        phone: ["", []],
        email: ["", []],
      }),
      render: ({ values, onNext, onBack }) => (
        <>
          <StepHeader
            step={2}
            total={2}
            title="Contacto (Opcional)"
            subtitle="Datos opcionales para recibos y comunicación con tus clientes."
          />
          <RHFForm
            formKey="business-step-3"
            defaultValues={values}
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
            onSubmit={onNext}
          >
            <StepShell
              onBack={() => onBack(values)}
              submitLabel="Crear negocio"
            >
              <TextField
                name="address"
                label="Dirección"
                placeholder="Escribe dirección de tu negocio"
                hint="Dirección de tu negocio"
              />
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
            </StepShell>
          </RHFForm>
        </>
      ),
    },
  },
  {
    return: ({ name, country, city, address, phone, email }) => ({
      name,
      country,
      city,
      address,
      phone,
      email,
    }),
  },
];

interface InputForm {
  id: string;
  name: string;
  country: string;
  city: string;
  address?: string;
  phone?: string;
  email?: string;
  logo_url?: string;
}

export function ButtonEditBusiness(input: InputForm) {
  const [open, setOpen] = React.useState(false);
  const isMobile = useIsMobile();

  if (!isMobile) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline">Edit Profile</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader className="hidden">
            <DialogTitle>Bussines</DialogTitle>
          </DialogHeader>
          <ProfileForm {...input} />
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button variant="outline">Edit Profile</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className="hidden">
          <DrawerTitle>Bussines</DrawerTitle>
        </DrawerHeader>
        <ProfileForm {...input} />
        <DrawerFooter className="pt-2">
          <DrawerClose asChild>
            <Button variant="outline">Cancel</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

function ProfileForm(input: InputForm) {
  const [submitting, setSubmitting] = React.useState(false);

  const onReturn = React.useCallback<OnReturn<Values>>(
    async (output: ReturnOutput<Values>) => {
      try {
        setSubmitting(true);
        const res = await updateBusiness({
          ...output,
          id: input.id,
        });
        setSubmitting(false);

        if ((res as any)?.error) {
          toast.error((res as any).error);
        } else {
          toast.success("Tu negocio ha sido actualizado correctamente");
        }
      } catch {
        setSubmitting(false);
        toast.error("Ocurrió un error. Intenta nuevamente.");
      }
    },
    []
  );
  return (
    <PageShell>
      <Formity<Values> schema={SchemaForm} onReturn={onReturn} inputs={input} />
      {submitting ? (
        <p className="mt-3 text-sm text-muted-foreground">Creando negocio…</p>
      ) : null}
    </PageShell>
  );
}
