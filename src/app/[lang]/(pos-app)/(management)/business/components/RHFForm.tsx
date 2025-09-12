"use client";

import { FormProvider, useForm } from "react-hook-form";

export function RHFForm({
  defaultValues,
  resolver,
  onSubmit,
  children,
  formKey,
}: {
  defaultValues: Record<string, any>;
  resolver: any;
  onSubmit: (values: any) => void;
  children: React.ReactNode;
  formKey: string;
}) {
  const methods = useForm({ defaultValues, resolver, mode: "onSubmit" });
  return (
    <FormProvider {...methods}>
      <form key={formKey} onSubmit={methods.handleSubmit(onSubmit)} noValidate>
        {children}
      </form>
    </FormProvider>
  );
}
