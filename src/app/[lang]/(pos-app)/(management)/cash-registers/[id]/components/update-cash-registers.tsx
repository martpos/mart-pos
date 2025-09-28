"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Switch } from "@/components/ui/switch";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { updatePinAction, updateRegisterAction } from "../actions";

const registerSchema = z.object({
  name: z.string().min(2, "El nombre es obligatorio"),
  is_active: z.boolean(),
});

const pinSchema = z
  .object({
    new_pin: z.string().min(4, "El PIN debe tener al menos 4 dígitos"),
    confirm_pin: z.string(),
  })
  .refine((data) => data.new_pin === data.confirm_pin, {
    message: "Los PIN no coinciden",
    path: ["confirm_pin"],
  });

export function RegisterForm({
  register,
}: {
  register: {
    id: string;
    name: string;
    is_active: boolean;
  };
}) {
  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: register.name,
      is_active: register.is_active,
    },
  });

  async function onSubmit(values: z.infer<typeof registerSchema>) {
    await updateRegisterAction(register.id, values);
    toast.success("Caja actualizada");
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Información de la Caja</CardTitle>
        <CardDescription>
          Actualiza el nombre y el estado de esta caja registradora.
        </CardDescription>
      </CardHeader>
      <Separator />
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Nombre */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Ej: Caja Principal" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="is_active"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Caja activa</FormLabel>
                    <CardDescription>
                      Habilita o deshabilita esta caja para usarla en ventas.
                    </CardDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <CardFooter className="px-0">
              <Button type="submit">Guardar cambios</Button>
            </CardFooter>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

export function PinForm({ registerId }: { registerId: string }) {
  const form = useForm<z.infer<typeof pinSchema>>({
    resolver: zodResolver(pinSchema),
    defaultValues: {
      new_pin: "",
      confirm_pin: "",
    },
  });

  async function onSubmit(values: z.infer<typeof pinSchema>) {
    await updatePinAction(registerId, values);
    toast.success("PIN actualizado");
    form.reset();
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Seguridad de la Caja</CardTitle>
        <CardDescription>
          Cambia el PIN para abrir y cerrar sesiones de esta caja. Solo el
          administrador puede modificarlo.
        </CardDescription>
      </CardHeader>
      <Separator />
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="new_pin"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nuevo PIN</FormLabel>
                  <FormControl>
                    <InputOTP
                      maxLength={4}
                      value={field.value}
                      onChange={field.onChange}
                    >
                      <InputOTPGroup>
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                        <InputOTPSlot index={3} />
                      </InputOTPGroup>
                    </InputOTP>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Confirmar PIN */}
            <FormField
              control={form.control}
              name="confirm_pin"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirmar PIN</FormLabel>
                  <FormControl>
                    <InputOTP
                      maxLength={4}
                      value={field.value}
                      onChange={field.onChange}
                    >
                      <InputOTPGroup>
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                        <InputOTPSlot index={3} />
                      </InputOTPGroup>
                    </InputOTP>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <CardFooter className="px-0">
              <Button type="submit">Actualizar PIN</Button>
            </CardFooter>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
