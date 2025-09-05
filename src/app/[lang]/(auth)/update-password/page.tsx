"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Icons } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { updatePassword, updatePasswordState } from "./action";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";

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
        <h2 className="text-2xl font-bold mb-2">Update Password</h2>
        <p className="mb-6">
          Please enter your new password and confirm it below.
        </p>
        <form
          action={(fd) => {
            setHasSubmitted(true);
            formAction(fd);
          }}
          className="mt-8 space-y-6"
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
              type="password"
              placeholder="Enter new password"
              className="w-full"
              required
            />
          </div>
          <Button className="w-full" type="submit">
            Update Password
          </Button>
        </form>
      </div>
    </div>
  );
}
