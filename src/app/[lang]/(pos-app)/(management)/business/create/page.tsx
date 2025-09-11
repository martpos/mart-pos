"use client";

import { SelectField } from "@/app/[lang]/(pos-app)/(management)/business/components/select-field";
import type {
  Form,
  OnReturn,
  Return,
  ReturnOutput,
  Schema,
  State,
} from "@formity/react";
import { Formity } from "@formity/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";
import { z } from "zod";
import { createBusiness } from "../action";
import { PageShell } from "../components/page-shell";
import { RHFForm } from "../components/RHFForm";
import { StepHeader } from "../components/step-header";
import { StepShell } from "../components/step-shell";
import { TextField } from "../components/text-field";
import { COUNTRIES_DATA } from "../libs/options";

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
      render: ({ values, onNext, onBack }) => {
        return (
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
        );
      },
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

export default function NewBusinessPage() {
  const [submitting, setSubmitting] = React.useState(false);
  const [geo, setGeo] = React.useState<{
    country?: string;
    city?: string;
  }>({});
  const router = useRouter();

  React.useEffect(() => {
    async function loadLocation() {
      try {
        const res = await fetch("/en/api/geo", {
          method: "GET",
        });
        const data = await res.json();
        console.log("data", data);

        setGeo(data);
      } catch (err) {
        console.error("Error cargando ubicación:", err);
      }
    }

    loadLocation();
  }, []);

  const initialState = React.useMemo<State>(
    () => ({
      points: [
        {
          path: [{ type: "list", slot: 0 }],
          values: {
            name: "",
            country: geo.country || "",
            city: geo.city || "",
          },
        },
      ],
      inputs: {
        type: "list",
        list: {
          0: {
            name: { data: { here: true, data: "" }, keys: {} },
            country: {
              data: { here: true, data: geo.country || "" },
              keys: {},
            },
            city: { data: { here: true, data: geo.city || "" }, keys: {} },
          },
        },
      },
    }),
    [geo]
  );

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
      <Formity<Values>
        key={geo?.country || "" + geo?.city}
        schema={SchemaForm}
        onReturn={onReturn}
        initialState={initialState}
      />
      {submitting ? (
        <p className="mt-3 text-sm text-muted-foreground">Creando negocio…</p>
      ) : null}
    </PageShell>
  );
}
