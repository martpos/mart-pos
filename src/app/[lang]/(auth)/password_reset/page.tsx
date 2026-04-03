"use client";

import { Icons } from "@/components/common/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { passwordReset, passwordResetState } from "./action";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { useTranslation } from "react-i18next";

const initialState: passwordResetState = {
  data: null,
  error: null,
  message: "POS",
  code: "unknown",
  title: "MART",
  type: "info",
};

export default function ResetPasswordPage() {
  const { t } = useTranslation("password_reset");
  const [state, formAction, isPending] = useActionState(
    passwordReset,
    initialState
  );
  const [hasSubmitted, setHasSubmitted] = useState(false);

  useEffect(() => {
    if (!hasSubmitted || isPending) return;

    if (state.type === "error") {
      toast.error(state.title, { description: state.message });
    }

    if (state.type === "success") {
      toast.success(state.title, { description: state.message });
    }
  }, [hasSubmitted, isPending, state.type, state.title, state.message]);

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Logo */}
        <Link
          href="/"
          className="flex w-full items-center self-center gap-2 font-medium"
        >
          <Icons.logo className="h-8.75 w-auto" />
          <Icons.logotipo className="h-5 w-auto" />
        </Link>

        {/* Header */}
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold">{t("header.title")}</h1>
          <p className="text-muted-foreground text-sm text-balance">
            {t("header.subtitle")}
          </p>
        </div>

        {/* Form */}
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
                {t("form.email_label")}
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder={t("form.email_placeholder") || ""}
              />
            </div>
          </div>

          <Button className="w-full" type="submit" disabled={isPending}>
            {t("form.button_send")}
          </Button>
        </form>

        {/* Footer */}
        <div className="text-center text-sm">
          {t("footer.remember")}{" "}
          <Link
            href="/login"
            type="button"
            className="underline underline-offset-4"
          >
            {t("footer.login")}
          </Link>
        </div>
      </div>
    </div>
  );
}
