"use client";

import { Icons } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { passwordReset, passwordResetState } from "./action";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
const initialState: passwordResetState = {
  data: null,
  error: null,
  message: "POS",
  code: "unknown",
  title: "MART",
  type: "info",
};

export default function ResetPasswordPage() {
  const [state, formAction, isPending] = useActionState(
    passwordReset,
    initialState
  );
  const [hasSubmitted, setHasSubmitted] = useState(false);

  useEffect(() => {
    if (!hasSubmitted || isPending) return;

    if (state.type === "error") {
      toast.error(state.title, {
        description: state.message,
      });
    }

    if (state.type === "success") {
      toast.success(state.title, {
        description: state.message,
      });
    }
  }, [hasSubmitted, isPending, state.type, state.title, state.message]);
  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <Icons.logo className="mx-auto h-12 w-auto" />
        <h2 className="text-2xl font-bold mb-2">Reset Your Password</h2>
        <p className="mt-2">
          Please enter your email address to receive a password reset link.
        </p>
        <form
          className="mt-8 space-y-6"
          action={(fd) => {
            setHasSubmitted(true);
            formAction(fd);
          }}
        >
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <Label htmlFor="email" className="sr-only">
                Email address
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="Enter your email address"
              />
            </div>
          </div>
          <Button className="w-full" type="submit">
            Send password reset email
          </Button>
        </form>
      </div>
    </div>
  );
}
