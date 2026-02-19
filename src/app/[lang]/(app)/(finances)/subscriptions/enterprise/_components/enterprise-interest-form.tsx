"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";
import { useState, useTransition } from "react";
import { submitEnterpriseInterestAction } from "../actions";

interface EnterpriseInterestFormProps {
  lang: string;
}

export function EnterpriseInterestForm({ lang }: EnterpriseInterestFormProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const onSubmit = (formData: FormData) => {
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const result = await submitEnterpriseInterestAction(formData);
      if (!result.ok) {
        setError(result.error || "No se pudo enviar la solicitud.");
        return;
      }
      setSuccess("Solicitud enviada. Nuestro equipo comercial te contactará pronto.");
    });
  };

  return (
    <div className="mx-auto w-full max-w-3xl p-4 md:p-6">
      <Card className="border-border/80 shadow-none">
        <CardHeader className="space-y-2">
          <CardTitle className="text-2xl">Solicitud Enterprise</CardTitle>
          <p className="text-muted-foreground text-sm">
            Cuéntanos sobre tu operación multi-sucursal para diseñar una propuesta
            a la medida.
          </p>
        </CardHeader>
        <CardContent>
          <form action={onSubmit} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="company_name">Empresa *</Label>
                <Input id="company_name" name="company_name" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact_name">Nombre de contacto *</Label>
                <Input id="contact_name" name="contact_name" required />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="work_email">Email de trabajo *</Label>
                <Input id="work_email" name="work_email" type="email" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Teléfono</Label>
                <Input id="phone" name="phone" />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="country">País</Label>
                <Input id="country" name="country" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stores_count">Número de sucursales *</Label>
                <Input id="stores_count" name="stores_count" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="monthly_sales">Ventas mensuales estimadas</Label>
                <Input id="monthly_sales" name="monthly_sales" />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="current_pos">POS actual</Label>
                <Input id="current_pos" name="current_pos" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="timeline">Tiempo estimado de implementación</Label>
                <Input id="timeline" name="timeline" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="requirements">Requerimientos clave</Label>
              <Textarea
                id="requirements"
                name="requirements"
                placeholder="Describe integraciones, reportes, operación multi-tienda, flujos especiales, etc."
                className="min-h-32"
              />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}
            {success && <p className="text-sm text-green-600">{success}</p>}

            <div className="flex items-center gap-3">
              <Button type="submit" disabled={isPending}>
                {isPending ? "Enviando..." : "Enviar solicitud"}
              </Button>
              <Button asChild variant="outline">
                <Link href={`/${lang}/subscriptions/plans`}>Volver a planes</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
