"use client";

import { Icons } from "@/components/icons";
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
import { createClient } from "@/lib/supabase/client";
import { IconUser } from "@tabler/icons-react";
import { X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { login, LoginState } from "./actions";

function maskEmail(email?: string | null) {
  if (!email) return "";
  const [name, domain] = email.split("@");
  if (!domain) return email;
  const maskedName =
    name.length > 2 ? name.slice(0, 2) + "*".repeat(name.length - 2) : name;
  const maskedDomain =
    domain.length > 5 ? domain.slice(0, 2) + "..." + domain.slice(-3) : domain;
  return `${maskedName}@${maskedDomain}`;
}

const initialState: LoginState = {
  data: { user: null, session: null, weakPassword: null },
  error: null,
  message: "POS",
  code: "unknown",
  title: "MART",
  type: "info",
};

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(login, initialState);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isBannerVisible, setIsBannerVisible] = useState(true);

  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function checkUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);
    }
    checkUser();
  }, [supabase]);

  useEffect(() => {
    if (!hasSubmitted || isPending) return;

    if (state.type === "error") {
      toast.error(state.title, { description: state.message });
    }

    if (state.type === "success") {
      toast.success(state.title, { description: state.message });
    }

    if (state.data.user && state.data.session) {
      router.push("/pos");
    }
  }, [state, router, hasSubmitted, isPending]);

  return (
    <div className="relative w-full flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
      {user && isBannerVisible && (
        <div className="bg-muted absolute flex items-center justify-center top-0 w-full border-b border-border px-4 py-3 text-foreground animate-in fade-in slide-in-from-top duration-300">
          <div className="flex gap-10 md:items-center">
            <div className="flex gap-3 items-center">
              <div
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15"
                aria-hidden="true"
              >
                <IconUser className="opacity-80 text-primary" size={16} />
              </div>
              <div className="flex grow flex-col justify-between gap-10 md:flex-row md:items-center">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">
                    {"You’re"} logged in as {maskEmail(user.email)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Access your dashboard or sign out to switch accounts.
                  </p>
                </div>

                <div className="flex gap-2 max-md:flex-wrap">
                  <Button
                    size="sm"
                    className="text-sm"
                    variant="outline"
                    asChild
                  >
                    <Link href={"/pos"}>Go to POS</Link>
                  </Button>
                  <Button
                    size="sm"
                    className="text-sm"
                    variant="ghost"
                    onClick={async () => {
                      await supabase.auth.signOut();
                      setUser(null);
                      toast("Signed out", {
                        description: "You’ve been logged out successfully.",
                      });
                    }}
                  >
                    Sign out
                  </Button>
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              className="group -my-1.5 -me-2 size-8 shrink-0 p-0 hover:bg-transparent"
              onClick={() => setIsBannerVisible(false)}
              aria-label="Close banner"
            >
              <X
                size={16}
                className="opacity-60 transition-opacity group-hover:opacity-100"
                aria-hidden="true"
              />
            </Button>
          </div>
        </div>
      )}

      <div className="flex w-full max-w-sm flex-col gap-6 mt-16">
        <Link
          href="/"
          className="flex items-center self-center gap-2 font-medium"
        >
          <Icons.logo className="w-auto h-[35px]" />
          <Icons.logotipo className="w-auto h-[20px]" />
        </Link>

        <div className="flex flex-col gap-6">
          <Card className="shadow-none transition-all duration-200">
            <CardHeader className="text-center">
              <CardTitle className="text-xl">Welcome back</CardTitle>
              <CardDescription>
                Enter your email and password to sign in
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form
                action={(fd) => {
                  setHasSubmitted(true);
                  formAction(fd);
                }}
              >
                <div className="grid gap-6">
                  <div className="grid gap-3">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="m@example.com"
                      disabled={isPending}
                    />
                  </div>

                  <div className="grid gap-3">
                    <div className="flex items-center">
                      <Label htmlFor="password">Password</Label>
                      <Link
                        href="/password_reset"
                        className="ml-auto text-sm underline-offset-4 hover:underline"
                      >
                        Forgot your password?
                      </Link>
                    </div>
                    <Input
                      name="password"
                      id="password"
                      type="password"
                      placeholder="********"
                      disabled={isPending}
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2"
                    disabled={isPending}
                  >
                    {isPending ? (
                      <>
                        <Icons.spinner className="h-4 w-4 animate-spin" />
                        Logging in...
                      </>
                    ) : (
                      "Login"
                    )}
                  </Button>

                  <div className="text-center text-sm">
                    Don&apos;t have an account?{" "}
                    <Link
                      href="/signup"
                      className="underline underline-offset-4 hover:text-primary"
                    >
                      Sign up
                    </Link>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="text-muted-foreground text-center text-xs text-balance">
            By clicking continue, you agree to our{" "}
            <Link
              href="/legal/terms"
              className="underline underline-offset-4 hover:text-primary"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              href="/legal/privacy"
              className="underline underline-offset-4 hover:text-primary"
            >
              Privacy Policy
            </Link>
            .
          </div>
        </div>
      </div>
    </div>
  );
}
