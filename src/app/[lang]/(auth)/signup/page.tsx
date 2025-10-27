"use client";

import { Icons } from "@/components/icons";
import { BorderBeam } from "@/components/ui/border-beam";
import { Button } from "@/components/ui/button";
import { CometCard } from "@/components/ui/comet-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RainbowButton } from "@/components/ui/rainbow-button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { IconUserFilled } from "@tabler/icons-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { signup, SingUpState } from "./actions";

const initialState: SingUpState = {
  data: { user: null, session: null },
  error: null,
  message: "POS",
  code: "unknown",
  title: "MART",
  type: "info",
};

export default function SignUpPage() {
  const [state, formAction, isPending] = useActionState(signup, initialState);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [user, setUser] = useState<any>(null);
  const navigation = useRouter();
  const supabase = createClient();
  const searchParams = useSearchParams();
  const plan = searchParams.get("plan");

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
      return;
    }

    if (state.type === "success") {
      toast.success(state.title, { description: state.message });
      navigation.push("/login");
      return;
    }

    if (state.type === "info") {
      toast(state.title, { description: state.message });
    }
  }, [hasSubmitted, isPending, state, navigation]);

  function maskEmail(email?: string | null) {
    if (!email) return "";
    const [name, domain] = email.split("@");
    if (!domain) return email;
    const maskedName =
      name.length > 2 ? name.slice(0, 2) + "*".repeat(name.length - 6) : name;
    const maskedDomain =
      domain.length > 5
        ? domain.slice(0, 2) + "..." + domain.slice(-3)
        : domain;
    return `${maskedName}@${maskedDomain}`;
  }

  return (
    <div className="grid min-h-svh w-full lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link href="/" className="flex items-center gap-2 font-medium">
            <Icons.logo className="w-auto h-[35px]" />
            <Icons.logotipo className="w-auto h-[20px]" />
          </Link>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center gap-8">
          <div className="w-full max-w-xs">
            <form
              action={(fd) => {
                setHasSubmitted(true);
                if (plan) fd.set("plan", plan);

                formAction(fd);
              }}
              className={cn("flex flex-col gap-6")}
            >
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-semibold">Create new account</h1>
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
                    disabled={isPending}
                  />
                </div>

                <div className="grid gap-3">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    name="password"
                    id="password"
                    type="password"
                    placeholder="********"
                    minLength={6}
                    required
                    disabled={isPending}
                  />
                </div>

                {plan === "trial" ? (
                  <RainbowButton disabled={isPending}>
                    {isPending ? (
                      <>
                        <Icons.spinner className="h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      "Create Account"
                    )}
                  </RainbowButton>
                ) : (
                  <Button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2"
                    disabled={isPending}
                  >
                    {isPending ? (
                      <>
                        <Icons.spinner className="h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      "Create Account"
                    )}
                  </Button>
                )}
              </div>

              <div className="text-center text-sm">
                Already have an account?{" "}
                <Link
                  href="/login"
                  type="button"
                  className="underline underline-offset-4 hover:text-primary"
                >
                  Login
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="bg-neutral-200 dark:bg-neutral-900 flex items-center w-full justify-center relative max-lg:hidden">
        <CometCard className="w-fit relative shadow-none">
          <div
            className="my-10 flex w-80 flex-col items-stretch rounded-[16px] dark:bg-neutral-950 bg-neutral-100 p-4"
            style={{ transformStyle: "preserve-3d" }}
          >
            <div className="mx-2 flex-1">
              <div className="relative mt-2 aspect-[3/4] w-full flex items-center justify-center">
                <IconUserFilled className="fill-neutral-500 dark:fill-neutral-700 w-40 h-40" />
              </div>
            </div>
            <div className="mt-2 flex flex-shrink-0 items-center justify-between p-4 font-mono text-primary">
              <div className="text-xs">
                {user ? maskEmail(user.email) : "Your Name"}
              </div>
              <div className="text-xs text-primary opacity-50">
                {user ? "You" : "Visitor"}
              </div>
            </div>
          </div>
          {plan === "trial" && (
            <>
              <BorderBeam
                duration={6}
                size={400}
                className="from-transparent via-red-500/50 to-transparent"
              />
              <BorderBeam
                duration={6}
                delay={1}
                size={400}
                borderWidth={2}
                className="from-transparent via-orange-500/20 to-transparent"
              />
              <BorderBeam
                duration={6}
                delay={2}
                size={400}
                borderWidth={2}
                className="from-transparent via-yellow-400/20 to-transparent"
              />
              <BorderBeam
                duration={6}
                delay={3}
                size={400}
                borderWidth={2}
                className="from-transparent via-green-500/20 to-transparent"
              />
              <BorderBeam
                duration={6}
                delay={4}
                size={400}
                borderWidth={2}
                className="from-transparent via-cyan-400/20 to-transparent"
              />
              <BorderBeam
                duration={6}
                delay={5}
                size={400}
                borderWidth={2}
                className="from-transparent via-blue-500/20 to-transparent"
              />
              <BorderBeam
                duration={6}
                delay={6}
                size={400}
                borderWidth={2}
                className="from-transparent via-violet-500/20 to-transparent"
              />
            </>
          )}
        </CometCard>
      </div>
    </div>
  );
}
