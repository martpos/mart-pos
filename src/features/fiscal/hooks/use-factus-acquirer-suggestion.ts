"use client";

import { getFactusAcquirerSuggestionAction } from "../actions/get-factus-acquirer-suggestion";
import type { FactusEnvironment } from "@/lib/fiscal/countries/co/factus-types";
import { useQuery } from "@tanstack/react-query";

export function useFactusAcquirerSuggestion(input: {
  environment: FactusEnvironment;
  identificationDocumentId: string;
  identificationNumber: string;
  enabled?: boolean;
}) {
  const identificationDocumentId = String(
    input.identificationDocumentId || "",
  ).trim();
  const identificationNumber = String(input.identificationNumber || "").trim();
  const enabled =
    (input.enabled ?? true) &&
    identificationDocumentId.length > 0 &&
    identificationNumber.length >= 5;

  return useQuery({
    queryKey: [
      "factus-acquirer-suggestion",
      input.environment,
      identificationDocumentId,
      identificationNumber,
    ],
    queryFn: async () => {
      const result = await getFactusAcquirerSuggestionAction({
        environment: input.environment,
        identificationDocumentId,
        identificationNumber,
      });

      if (result.error) {
        throw new Error(result.error);
      }

      return result.data;
    },
    enabled,
    staleTime: 60_000,
    retry: false,
  });
}
