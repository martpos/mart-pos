"use client";

import {
  createMposCoreClient,
  MposCoreError,
  type MposCoreClientOptions,
} from "./client.ts";
import {
  saveMposCoreBridgeCredentials,
  type MposCoreBridgeCredentials,
} from "./storage.ts";

interface AutoPairMposCoreBridgeOptions
  extends Pick<MposCoreClientOptions, "fetchImpl" | "timeoutMs"> {
  bridgeUrl: string;
  origin?: string;
  clientBrowser?: string;
  locale?: string;
  theme?: string;
}

async function validateBridgeCredentials(
  credentials: MposCoreBridgeCredentials,
  options?: Pick<MposCoreClientOptions, "fetchImpl" | "timeoutMs" | "origin">,
) {
  const client = createMposCoreClient({
    baseUrl: credentials.bridgeUrl,
    token: credentials.token,
    tokenHeader: credentials.tokenHeader,
    fetchImpl: options?.fetchImpl,
    timeoutMs: options?.timeoutMs,
    origin: options?.origin,
  });

  await client.getBridgePrinters();
}

export async function autoPairMposCoreBridge(
  options: AutoPairMposCoreBridgeOptions,
) {
  const client = createMposCoreClient({
    baseUrl: options.bridgeUrl,
    origin: options.origin,
    fetchImpl: options.fetchImpl,
    timeoutMs: options.timeoutMs,
  });
  const status = await client.getPairingStatus();

  if (!status.active || !status.code) {
    throw new MposCoreError(
      "pairing_expired",
      "No hay una sesion de pairing activa en MPOS Core.",
      { detail: status },
    );
  }

  const exchange = await client.exchangePairingCode({
    code: status.code,
    origin: options.origin,
    clientBrowser: options.clientBrowser,
    locale: options.locale,
    theme: options.theme,
  });

  const credentials = {
    bridgeUrl: options.bridgeUrl,
    token: exchange.token,
    tokenHeader: exchange.tokenHeader,
    allowedOrigin: exchange.allowedOrigin,
    originAllowed: exchange.originAllowed,
    clientBrowser: options.clientBrowser ?? null,
    pairedAt: new Date().toISOString(),
    lastConnectionState: "paired",
  } satisfies MposCoreBridgeCredentials;

  await validateBridgeCredentials(credentials, options);

  return credentials;
}

export async function exchangeMposCorePairingCode(input: {
  bridgeUrl: string;
  code: string;
  origin?: string;
  clientBrowser?: string;
  locale?: string;
  theme?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}) {
  const client = createMposCoreClient({
    baseUrl: input.bridgeUrl,
    origin: input.origin,
    fetchImpl: input.fetchImpl,
    timeoutMs: input.timeoutMs,
  });
  const exchange = await client.exchangePairingCode({
    code: input.code,
    origin: input.origin,
    clientBrowser: input.clientBrowser,
    locale: input.locale,
    theme: input.theme,
  });

  const credentials = {
    bridgeUrl: input.bridgeUrl,
    token: exchange.token,
    tokenHeader: exchange.tokenHeader,
    allowedOrigin: exchange.allowedOrigin,
    originAllowed: exchange.originAllowed,
    clientBrowser: input.clientBrowser ?? null,
    pairedAt: new Date().toISOString(),
    lastConnectionState: "paired",
  } satisfies MposCoreBridgeCredentials;

  await validateBridgeCredentials(credentials, input);

  return credentials;
}

export function persistMposCoreBridgeCredentials(
  credentials: MposCoreBridgeCredentials,
) {
  saveMposCoreBridgeCredentials(credentials);
  return credentials;
}
