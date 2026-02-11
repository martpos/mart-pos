"use client";

import { useMutation } from "@tanstack/react-query";
import { createBusinessAction } from "@/pos/actions/create-business";

interface CreateBusinessInput {
  storeName: string;
  employeeName: string;
  country: string;
  currencyCode: string;
  city: string;
  storeType: string;
  employeeCount: string;
  usesPosSystem: boolean;
  previousPosName: string | null;
  registerName: string;
  lang: string;
}

export function useCreateBusiness() {
  return useMutation({
    mutationFn: async (input: CreateBusinessInput) => {
      const { data, error } = await createBusinessAction(input);
      if (error) throw error;
      return data;
    },
  });
}
