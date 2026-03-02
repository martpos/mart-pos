"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createInvitationEmployeeAction } from "@/pos/actions/create-invitation-employee";

export type EmployeeRole = "admin" | "cashier" | "owner";

export interface EmployeeRecord {
  id: string;
  full_name: string;
  email: string;
  role: EmployeeRole | string;
  phone_number: string;
  second_phone_number?: string | null;
  photo: string | null;
  is_active: boolean;
  requieres_pin_cash_register: boolean;
  created_at: string;
  internal_id?: string | null;
  invitation_status?: "pending" | "accepted" | string | null;
  pin_hash?: string | null;
}

interface CreateEmployeeInput {
  storeId: string;
  fullName: string;
  email: string;
  role: "admin" | "cashier";
  pin: string;
  lang: string;
  employee_id: string;
}

export function generateEmployeeInternalId() {
  const length = 6 + Math.floor(Math.random() * 3);
  let value = "";
  for (let i = 0; i < length; i += 1) {
    value += Math.floor(Math.random() * 10).toString();
  }
  return value;
}

export function generateUniqueEmployeeInternalId(existing: string[]) {
  let next = generateEmployeeInternalId();
  let guard = 0;
  while (existing.includes(next) && guard < 20) {
    next = generateEmployeeInternalId();
    guard += 1;
  }
  return next;
}

async function hashPin(pin: string) {
  const encoder = new TextEncoder();
  const data = encoder.encode(pin);
  const digest = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(digest));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

interface CreateEmployeePayload extends CreateEmployeeInput {
  internalId: string;
}

export function useCreateEmployee() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (input: CreateEmployeePayload) => {
      const pinHash = await hashPin(input.pin);

      const { data, error, inviteError } = await createInvitationEmployeeAction(
        {
          storeId: input.storeId,
          email: input.email.trim().toLowerCase(),
          fullName: input.fullName.trim(),
          role: input.role,
          internalId: input.internalId,
          pinHash,
          lang: input.lang,
          employee_id: input.employee_id,
        },
      );

      if (error) {
        throw error;
      }

      return { id: data, internalId: input.internalId, inviteError };
    },
    onMutate: async (input) => {
      if (!input.storeId) return { previous: [], storeId: input.storeId };
      await queryClient.cancelQueries({
        queryKey: ["store-employees", input.storeId],
      });

      const previous =
        (queryClient.getQueryData([
          "store-employees",
          input.storeId,
        ]) as EmployeeRecord[]) || [];

      const now = new Date().toISOString();

      const optimistic: EmployeeRecord = {
        id: `optimistic-${crypto.randomUUID()}`,
        full_name: input.fullName.trim(),
        email: input.email.trim().toLowerCase(),
        role: input.role,
        phone_number: "",
        second_phone_number: "",
        photo: null,
        is_active: true,
        requieres_pin_cash_register: true,
        created_at: now,
        internal_id: input.internalId,
        invitation_status: "pending",
      };

      queryClient.setQueryData(
        ["store-employees", input.storeId],
        [optimistic, ...previous],
      );

      return { previous, storeId: input.storeId, optimisticId: optimistic.id };
    },
    onError: (_err, _input, context) => {
      if (!context?.storeId) return;
      queryClient.setQueryData(
        ["store-employees", context.storeId],
        context.previous,
      );
    },
    onSuccess: (data, _input, context) => {
      if (!context?.storeId) return;
      const existing =
        (queryClient.getQueryData([
          "store-employees",
          context.storeId,
        ]) as EmployeeRecord[]) || [];

      const next = existing.map((emp) =>
        emp.id === context.optimisticId
          ? {
              ...emp,
              id: data.id || emp.id,
              internal_id: data.internalId || emp.internal_id,
            }
          : emp,
      );

      queryClient.setQueryData(["store-employees", context.storeId], next);
    },
  });

  const createEmployee = async (input: CreateEmployeeInput) => {
    const existing =
      (queryClient.getQueryData([
        "store-employees",
        input.storeId,
      ]) as EmployeeRecord[]) || [];

    const existingIds = existing
      .map((e) => e.internal_id)
      .filter(Boolean) as string[];

    const internalId = generateUniqueEmployeeInternalId(existingIds);

    return mutation.mutateAsync({ ...input, internalId });
  };

  return {
    createEmployee,
    isPending: mutation.isPending,
    error: mutation.error,
  };
}
