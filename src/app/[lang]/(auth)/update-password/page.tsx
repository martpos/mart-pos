"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Icons } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { updatePassword, updatePasswordState } from "./action";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { useRouter } from "next/navigation";

const initialState: updatePasswordState = {
  data: { user: null },
  error: null,
  message: "POS",
  code: "unknown",
  title: "MART",
  type: "info",
};

export default function UpdatePasswordPage() {
  const [state, formAction, isPending] = useActionState(
    updatePassword,
    initialState
  );
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const navigation = useRouter();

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
      navigation.push("/login");
    }
  }, [
    hasSubmitted,
    isPending,
    state.type,
    state.title,
    state.message,
    navigation,
  ]);
  return (
    <div className="min-h-screen w-full flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <Link
          href="/"
          className="flex w-full items-center self-center gap-2 font-medium"
        >
          <Icons.logo className="w-auto h-[35px]" />
          <Icons.logotipo className="w-auto h-[20px]" />
        </Link>
        <div className="flex w-full flex-col gap-2">
          <h1 className="text-2xl font-semibold">Update Your Password</h1>
          <p className="text-muted-foreground text-sm text-balance">
            Please enter your new password below.
          </p>
        </div>
        <form
          action={(fd) => {
            setHasSubmitted(true);
            formAction(fd);
          }}
          className="mt-8 w-full space-y-6"
        >
          <div className="mb-4">
            <Label
              htmlFor="newPassword"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              New Password
            </Label>
            <Input
              id="newPassword"
              name="password"
              type="password"
              placeholder="Enter new password"
              className="w-full"
            />
          </div>
          <Button className="w-full" type="submit">
            Update Password
          </Button>
        </form>
        <div className="text-center text-sm">
          Remember your password?{" "}
          <Link
            href="/login"
            type="button"
            className="underline underline-offset-4"
          >
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}
