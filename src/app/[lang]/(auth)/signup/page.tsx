import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Icons } from "@/components/icons";

export default function LoginForm() {
  return (
    <>
      <Icons.logo className="w-auto h-[35px] absolute left-5 top-5" />

      <Card className="mx-auto md:min-w-[25rem] max-w-[25rem]">
        <CardHeader>
          <CardTitle className="text-xl">Registrarse</CardTitle>
          <CardDescription>
            Introduzca su información para crear una cuenta
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="first-name">Nombre</Label>
                <Input id="first-name" placeholder="Jeff" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="last-name">Apellido</Label>
                <Input id="last-name" placeholder="Mendoza" required />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="business-name">Nombre del negocio</Label>
              <Input
                id="business-name"
                type="text"
                placeholder="Mi Negocio"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Correo Electrónico</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Contraseña</Label>
              <Input id="password" placeholder="********" type="password" />
            </div>
            <Button type="submit" className="w-full">
              Crear una cuenta
            </Button>
            <Button variant="outline" className="w-full">
              Registrarse con Google
            </Button>
          </div>
          <div className="mt-4 text-center text-sm">
            ¿Ya tienes una cuenta?{" "}
            <Link href="/login" className="underline">
              Iniciar sesión
            </Link>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
