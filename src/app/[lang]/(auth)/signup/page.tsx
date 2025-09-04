"use client";

import { Icons } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { signup } from "./actions";
import Link from "next/link";
import Image from "next/image";

const initialState = {
  data: { user: null, session: null },
  error: null,
};

export default function SingUpPage() {
  const [state, formAction, isPending] = useActionState(signup, initialState);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const navigation = useRouter();

  useEffect(() => {
    if (!hasSubmitted || isPending) return;

    if (state.error) {
      toast.error(state.error.message);
      return;
    }

    switch (state.status) {
      case "ok":
        toast.success(
          state.message ??
            "Cuenta creada exitosamente. Inicia sesión por favor."
        );
        navigation.push("/pos");
        break;
      case "duplicate":
        toast.message(
          state.message ??
            "Hemos recibido tu solicitud. Si hay más pasos necesarios, te lo haremos saber por correo."
        );
        navigation.push("/login");
        break;
      case "error":
      default:
        toast.error(
          "Ha ocurrido un inconveniente. Inténtalo de nuevo más tarde."
        );
        break;
    }
  }, [
    hasSubmitted,
    isPending,
    state.error,
    state.status,
    state.message,
    navigation,
  ]);

  return (
    <div className="grid min-h-svh w-full lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <a href="#" className="flex items-center gap-2 font-medium">
            <Icons.logo className="w-auto h-[35px]" />
            <Icons.logotipo className="w-auto h-[20px]" />
          </a>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <form
              action={(fd) => {
                setHasSubmitted(true);
                formAction(fd);
              }}
              className={cn("flex flex-col gap-6")}
            >
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold">Create new account</h1>
                <p className="text-muted-foreground text-sm text-balance">
                  Enter your email below to create your account
                </p>
              </div>
              <div className="grid gap-6">
                <div className="grid gap-3">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="m@example.com"
                    required
                  />
                </div>
                <div className="grid gap-3">
                  <div className="flex items-center">
                    <Label htmlFor="password">Password</Label>
                    <a
                      href="#"
                      className="ml-auto text-sm underline-offset-4 hover:underline"
                    >
                      Forgot your password?
                    </a>
                  </div>
                  <Input
                    name="password"
                    id="password"
                    type="password"
                    required
                  />
                </div>
                <Button type="submit" className="w-full">
                  Create Account
                </Button>
                <div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
                  <span className="bg-background text-muted-foreground relative z-10 px-2">
                    Or continue with
                  </span>
                </div>
                <Button variant="outline" className="w-full">
                  <Icons.google className="size-4" />
                  Login with Google
                </Button>
              </div>
              <div className="text-center text-sm">
                Already have an account?{" "}
                <Link
                  href="/login"
                  type="button"
                  className="underline underline-offset-4"
                >
                  Login
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
      <div className="bg-muted relative hidden lg:block">
        <Image
          width={800}
          height={600}
          src="/placeholder.svg"
          alt="Image"
          className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
        />
      </div>
    </div>
  );
}
