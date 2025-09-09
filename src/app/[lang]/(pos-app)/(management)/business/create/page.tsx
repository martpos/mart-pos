"use client";

import type {
  Form,
  OnReturn,
  Return,
  ReturnOutput,
  Schema,
} from "@formity/react";
import { Formity } from "@formity/react";
import { zodResolver } from "@hookform/resolvers/zod";
import * as React from "react";
import { FormProvider, useForm, useFormContext } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "lucide-react";
import { SelectField } from "@/components/select-field";
import { useRouter } from "next/navigation";
import { createBusiness } from "../action";
import { countries, currencies, timezones } from "../utils/options";

function PageShell({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-2xl px-4 py-10">{children}</div>;
}

function StepHeader({
  step,
  total,
  title,
  subtitle,
}: {
  step: number;
  total: number;
  title: string;
  subtitle?: string;
}) {
  const pct = Math.round((step / total) * 100);
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          Paso {step} de {total}
        </p>
        <p className="text-xs tabular-nums text-muted-foreground">{pct}%</p>
      </div>
      <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-foreground" style={{ width: `${pct}%` }} />
      </div>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold leading-tight">{title}</h1>
        {subtitle ? (
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>
      <Separator className="my-4" />
    </div>
  );
}

function StepShell({
  children,
  onBack,
  submitLabel,
  isSubmitting,
}: {
  children: React.ReactNode;
  onBack?: () => void;
  submitLabel: string;
  isSubmitting?: boolean;
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4">{children}</div>
      <div className="flex gap-2">
        {onBack ? (
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            disabled={isSubmitting}
          >
            Atrás
          </Button>
        ) : null}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Guardando…
            </span>
          ) : (
            submitLabel
          )}
        </Button>
      </div>
    </div>
  );
}

function RHFForm({
  defaultValues,
  resolver,
  onSubmit,
  children,
  formKey,
}: {
  defaultValues: Record<string, any>;
  resolver: any;
  onSubmit: (values: any) => void;
  children: React.ReactNode;
  formKey: string;
}) {
  const methods = useForm({ defaultValues, resolver, mode: "onSubmit" });
  return (
    <FormProvider {...methods}>
      <form key={formKey} onSubmit={methods.handleSubmit(onSubmit)} noValidate>
        {children}
      </form>
    </FormProvider>
  );
}

function TextField({
  name,
  label,
  type = "text",
  placeholder,
  hint,
}: {
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
  hint?: string;
}) {
  const {
    register,
    formState: { errors },
  } = useFormContext();
  const err = (errors as any)?.[name]?.message as string | undefined;

  return (
    <div className="grid gap-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        type={type}
        placeholder={placeholder}
        {...register(name)}
      />
      {err ? (
        <p className="text-sm text-red-600">{err}</p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

type Values = [
  // Paso 1: básico
  Form<{ name: string; currency: string }>,
  // Paso 2: ubicación
  Form<{ country: string; city: string; timezone: string }>,
  // Paso 3: contacto
  Form<{ address: string; phone: string; email: string }>,
  // Return: payload final
  Return<{
    name: string;
    currency: string;
    country: string;
    city: string;
    address: string;
    phone: string;
    email: string;
    timezone: string;
  }>
];

const schema: Schema<Values> = [
  {
    form: {
      values: () => ({
        name: ["", []],
        currency: ["", []],
      }),
      render: ({ values, onNext }) => (
        <>
          <StepHeader
            step={1}
            total={3}
            title="Información básica del negocio"
            subtitle="Elige un nombre claro y define la moneda principal de tu operación."
          />
          <RHFForm
            formKey="business-step-1"
            defaultValues={values}
            resolver={zodResolver(
              z.object({
                name: z
                  .string()
                  .min(2, "El nombre debe tener al menos 2 caracteres")
                  .max(80, "Máximo 80 caracteres"),
                currency: z.string().min(3, "La moneda es obligatoria"),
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

              <SelectField
                name="currency"
                label="Moneda"
                options={currencies}
                placeholder="Selecciona moneda"
                hint="Selecciona la moneda principal de tu negocio."
              />
            </StepShell>
          </RHFForm>
        </>
      ),
    },
  },
  {
    form: {
      values: () => ({
        country: ["", []],
        city: ["", []],
        timezone: ["", []],
      }),
      render: ({ values, onNext, onBack }) => (
        <>
          <StepHeader
            step={2}
            total={3}
            title="Ubicación"
            subtitle="Nos ayuda a configurar horarios y formatos locales."
          />
          <RHFForm
            formKey="business-step-2"
            defaultValues={values}
            resolver={zodResolver(
              z.object({
                country: z
                  .string({
                    message: "Seleciona un pais",
                  })
                  .min(1, "Selecciona un país"),
                city: z
                  .string({
                    message: "Escribe la ciudad",
                  })
                  .min(1, "Escribe la ciudad"),
                timezone: z
                  .string({
                    message: "Selecciona zona horaria",
                  })
                  .min(1, "Selecciona zona horaria"),
              })
            )}
            onSubmit={onNext}
          >
            <StepShell onBack={() => onBack(values)} submitLabel="Siguiente">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <SelectField
                  name="country"
                  label="País"
                  options={countries}
                  placeholder="Selecciona país"
                  hint="Seleciona país"
                />
                <TextField
                  name="city"
                  label="Ciudad"
                  placeholder="Escribe la ciudad"
                  hint="Escribe la ciudad."
                />
              </div>
              <SelectField
                name="timezone"
                label="Zona horaria"
                options={timezones}
                placeholder="Selecciona zona horaria"
                hint="Seleciona zona horaria"
              />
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
            step={3}
            total={3}
            title="Contacto"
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
            </StepShell>
          </RHFForm>
        </>
      ),
    },
  },
  {
    return: ({
      name,
      currency,
      country,
      city,
      address,
      phone,
      email,
      timezone,
    }) => ({
      name,
      currency,
      country,
      city,
      address,
      phone,
      email,
      timezone,
    }),
  },
];

export default function NewBusinessPage() {
  const [submitting, setSubmitting] = React.useState(false);
  const router = useRouter();

  const onReturn = React.useCallback<OnReturn<Values>>(
    async (output: ReturnOutput<Values>) => {
      try {
        setSubmitting(true);
        const res = await createBusiness(output);
        setSubmitting(false);

        if ((res as any)?.error) {
          toast.error((res as any).error);
        } else {
          toast.success("🎉 ¡Negocio creado con éxito!");
          router.push("/business");
        }
      } catch {
        setSubmitting(false);
        toast.error("Ocurrió un error. Intenta nuevamente.");
      }
    },
    [router]
  );

  return (
    <PageShell>
      <Formity<Values> schema={schema} onReturn={onReturn} />
      {submitting ? (
        <p className="mt-3 text-sm text-muted-foreground">Creando negocio…</p>
      ) : null}
    </PageShell>
  );
}
