"use client";

import { Icons } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { CometCard } from "@/components/ui/comet-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { IconUserFilled } from "@tabler/icons-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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

export default function SingUpPage() {
  const [state, formAction, isPending] = useActionState(signup, initialState);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const navigation = useRouter();

  useEffect(() => {
    if (!hasSubmitted || isPending) return;

    if (state.type === "error") {
      toast.error(state.title, {
        description: state.message,
      });
      return;
    }

    if (state.type === "success") {
      toast.success(state.title, {
        description: state.message,
      });
      navigation.push("/login");
      return;
    }

    if (state.type === "info") {
      toast(state.title, {
        description: state.message,
      });
    }
  }, [
    hasSubmitted,
    isPending,
    state.error,
    state.message,
    navigation,
    state.title,
    state.type,
  ]);

  return (
    <div className="grid min-h-svh w-full lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link href="/" className="flex items-center gap-2 font-medium">
            <Icons.logo className="w-auto h-[35px]" />
            <Icons.logotipo className="w-auto h-[20px]" />
          </Link>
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
                  />
                </div>
                <div className="grid gap-3">
                  <div className="flex items-center">
                    <Label htmlFor="password">Password</Label>
                  </div>
                  <Input
                    name="password"
                    id="password"
                    type="password"
                    placeholder="********"
                    minLength={6}
                    required
                  />
                </div>
                <Button type="submit" className="w-full">
                  Create Account
                </Button>
                {/* Comming Soon */}
                {/* <div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
                  <span className="bg-background text-muted-foreground relative z-10 px-2">
                    Or continue with
                  </span>
                </div>
                <Button variant="outline" className="w-full">
                  <Icons.google className="size-4" />
                  Login with Google
                </Button> */}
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
      <div className="bg-neutral-200 flex items-center w-full justify-center relative max-lg:hidden">
        <CometCard className="w-fit shadow-none">
          <button
            type="button"
            className="my-10 flex w-80 cursor-pointer shadow-none flex-col items-stretch rounded-[16px] border-0 dark:bg-[#1F2121] bg-neutral-100 p-2 md:my-20 md:p-4"
            aria-label="View invite F7RA"
            style={{
              transformStyle: "preserve-3d",
              transform: "none",
              opacity: 1,
            }}
          >
            <div className="mx-2 flex-1">
              <div className="relative mt-2 aspect-[3/4] w-full flex items-center justify-center">
                <IconUserFilled className="fill-neutral-500 w-40 h-40" />
              </div>
            </div>
            <div className="mt-2 flex flex-shrink-0 items-center justify-between p-4 font-mono text-primary">
              <div className="text-xs">Jefferson Lopez</div>
              <div className="text-xs text-primary opacity-50">Owner</div>
            </div>
          </button>
        </CometCard>
      </div>
    </div>
  );
}
