"use server";

import {
  getFactusAcquirerByDocument,
  normalizeFactusError,
} from "@/lib/fiscal/countries/co/factus-client";
import type {
  FactusAcquirerData,
  FactusEnvironment,
} from "@/lib/fiscal/countries/co/factus-types";

export async function getFactusAcquirerSuggestionAction(input: {
  environment: FactusEnvironment;
  identificationDocumentId: string;
  identificationNumber: string;
}) {
  const identificationDocumentId = String(
    input.identificationDocumentId || "",
  ).trim();
  const identificationNumber = String(
    input.identificationNumber || "",
  ).trim();

  if (!identificationDocumentId || !identificationNumber) {
    return {
      data: null as FactusAcquirerData | null,
      error: null as string | null,
    };
  }

  try {
    const data = await getFactusAcquirerByDocument(input.environment, {
      identificationDocumentId,
      identificationNumber,
    });

    return {
      data,
      error: null as string | null,
    };
  } catch (error) {
    const normalized = normalizeFactusError(error);
    return {
      data: null as FactusAcquirerData | null,
      error: normalized.message,
    };
  }
}
