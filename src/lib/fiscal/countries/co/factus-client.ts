import {
  FactusAcquirerData,
  FactusApiResponse,
  FactusBillResponseData,
  FactusCreditNotePayload,
  FactusCreditNoteResponseData,
  FactusEnvironment,
  FactusInvoicePayload,
  FactusMunicipality,
  FactusUnitMeasure,
} from "@/lib/fiscal/countries/co/factus-types";

type FactusTokenCache = {
  token: string;
  expiresAt: number;
};

const tokenCache: Partial<Record<FactusEnvironment, FactusTokenCache>> = {};
const unitMeasuresCache: Partial<Record<FactusEnvironment, FactusUnitMeasure[]>> =
  {};

function resolveBaseUrl(environment: FactusEnvironment) {
  if (environment === "production") {
    return "https://api.factus.com.co";
  }
  return "https://api-sandbox.factus.com.co";
}

function resolveCredential(environment: FactusEnvironment, name: string) {
  const scoped = process.env[`FACTUS_${environment.toUpperCase()}_${name}`];
  if (scoped) return scoped;
  return process.env[`FACTUS_${name}`];
}

function assertFactusConfig(environment: FactusEnvironment) {
  const clientId = resolveCredential(environment, "CLIENT_ID");
  const clientSecret = resolveCredential(environment, "CLIENT_SECRET");
  const username = resolveCredential(environment, "USERNAME");
  const password = resolveCredential(environment, "PASSWORD");

  if (!clientId || !clientSecret || !username || !password) {
    throw new Error(
      "Missing Factus credentials. Define FACTUS_CLIENT_ID/CLIENT_SECRET/USERNAME/PASSWORD.",
    );
  }

  return { clientId, clientSecret, username, password };
}

function getTimeoutMs() {
  const value = Number(process.env.FACTUS_TIMEOUT_MS ?? 20_000);
  if (Number.isFinite(value) && value > 0) return value;
  return 20_000;
}

async function fetchWithTimeout(
  input: string,
  init: RequestInit,
): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), getTimeoutMs());
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

function normalizeFactusErrorMessage(payload: any, fallback: string) {
  const errors = payload?.errors;
  if (Array.isArray(errors) && errors.length > 0) {
    const first = errors[0];
    return first?.message || first?.detail || fallback;
  }
  return payload?.message || fallback;
}

async function getAccessToken(environment: FactusEnvironment) {
  const now = Date.now();
  const cache = tokenCache[environment];
  if (cache && cache.expiresAt > now + 15_000) {
    return cache.token;
  }

  const credentials = assertFactusConfig(environment);
  const tokenUrl = `${resolveBaseUrl(environment)}/oauth/token`;
  const body = new URLSearchParams({
    grant_type: "password",
    client_id: credentials.clientId,
    client_secret: credentials.clientSecret,
    username: credentials.username,
    password: credentials.password,
  });

  const response = await fetchWithTimeout(tokenUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body,
    cache: "no-store",
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.access_token) {
    const detail = normalizeFactusErrorMessage(
      payload,
      `Factus auth failed (${response.status})`,
    );
    throw new Error(detail);
  }

  const expiresIn = Number(payload.expires_in ?? 3600);
  tokenCache[environment] = {
    token: payload.access_token,
    expiresAt: now + Math.max(30, expiresIn - 30) * 1000,
  };

  return payload.access_token as string;
}

async function factusRequest<TData>(
  environment: FactusEnvironment,
  path: string,
  payload: unknown,
) {
  const token = await getAccessToken(environment);
  const url = `${resolveBaseUrl(environment)}${path}`;

  const response = await fetchWithTimeout(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const responsePayload = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = normalizeFactusErrorMessage(
      responsePayload,
      `Factus request failed (${response.status})`,
    );
    const error = new Error(detail);
    (error as any).factusStatus = response.status;
    (error as any).factusPayload = responsePayload;
    throw error;
  }

  return responsePayload as FactusApiResponse<TData>;
}

async function factusGetRequest<TData>(
  environment: FactusEnvironment,
  path: string,
) {
  const token = await getAccessToken(environment);
  const url = `${resolveBaseUrl(environment)}${path}`;

  const response = await fetchWithTimeout(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  const responsePayload = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = normalizeFactusErrorMessage(
      responsePayload,
      `Factus request failed (${response.status})`,
    );
    const error = new Error(detail);
    (error as any).factusStatus = response.status;
    (error as any).factusPayload = responsePayload;
    throw error;
  }

  return responsePayload as FactusApiResponse<TData> | any;
}

async function factusDeleteRequest<TData>(
  environment: FactusEnvironment,
  path: string,
) {
  const token = await getAccessToken(environment);
  const url = `${resolveBaseUrl(environment)}${path}`;

  const response = await fetchWithTimeout(url, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  const responsePayload = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = normalizeFactusErrorMessage(
      responsePayload,
      `Factus request failed (${response.status})`,
    );
    const error = new Error(detail);
    (error as any).factusStatus = response.status;
    (error as any).factusPayload = responsePayload;
    throw error;
  }

  return responsePayload as FactusApiResponse<TData> | any;
}

export async function submitFactusInvoice(
  environment: FactusEnvironment,
  payload: FactusInvoicePayload,
) {
  return factusRequest<FactusBillResponseData>(environment, "/v1/bills/validate", payload);
}

export async function submitFactusCreditNote(
  environment: FactusEnvironment,
  payload: FactusCreditNotePayload,
) {
  return factusRequest<FactusCreditNoteResponseData>(
    environment,
    "/v1/credit-notes/validate",
    payload,
  );
}

export async function getFactusNumberingRanges(
  environment: FactusEnvironment,
  filters?: {
    isActive?: boolean;
    document?: string | number;
  },
) {
  const params = new URLSearchParams();
  if (typeof filters?.isActive === "boolean") {
    params.set("filter[is_active]", filters.isActive ? "1" : "0");
  }
  if (filters?.document !== undefined && filters?.document !== null) {
    params.set("filter[document]", String(filters.document));
  }

  const qs = params.toString();
  const path = `/v1/numbering-ranges${qs ? `?${qs}` : ""}`;
  const responsePayload = await factusGetRequest<any>(environment, path);

  const list = Array.isArray(responsePayload?.data?.data)
    ? responsePayload.data.data
    : Array.isArray(responsePayload?.data)
      ? responsePayload.data
      : Array.isArray(responsePayload)
        ? responsePayload
        : [];

  return list as Array<Record<string, any>>;
}

function extractFactusCollection(payload: any) {
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload)) return payload;
  return [];
}

function extractPagination(payload: any) {
  const current =
    Number(
      payload?.data?.current_page ??
        payload?.current_page ??
        payload?.meta?.current_page,
    ) || 1;
  const last =
    Number(
      payload?.data?.last_page ??
        payload?.last_page ??
        payload?.meta?.last_page,
    ) || null;
  return { current, last };
}

async function fetchFactusAllPages(
  environment: FactusEnvironment,
  path: string,
  perPage = 500,
) {
  const maxPages = 50;
  const result: any[] = [];

  for (let page = 1; page <= maxPages; page += 1) {
    const qs = new URLSearchParams({
      page: String(page),
      per_page: String(perPage),
    }).toString();
    const responsePayload = await factusGetRequest<any>(
      environment,
      `${path}?${qs}`,
    );
    const rows = extractFactusCollection(responsePayload);
    if (!rows.length) break;
    result.push(...rows);

    const { current, last } = extractPagination(responsePayload);
    if (last && current >= last) break;
    if (rows.length < perPage) break;
  }

  return result;
}

export async function getFactusMunicipalitiesCatalog(
  environment: FactusEnvironment,
) {
  const rows = await fetchFactusAllPages(environment, "/v1/municipalities");
  return rows.map((row: any) => ({
    id: row?.id,
    code: row?.code,
    name: row?.name,
    department:
      row?.department?.name ?? row?.department_name ?? row?.department ?? null,
  }));
}

export async function getFactusTributesCatalog(environment: FactusEnvironment) {
  const rows = await fetchFactusAllPages(environment, "/v1/tributes/products");
  return rows.map((row: any) => ({
    id: row?.id,
    code: row?.code,
    name: row?.name,
  }));
}

export async function getFactusUnitMeasuresCatalog(environment: FactusEnvironment) {
  const cached = unitMeasuresCache[environment];
  if (cached) return cached;

  const rows = await fetchFactusAllPages(environment, "/v1/unit-measures");
  const mapped = rows
    .map(
      (row: any) =>
        ({
          id: Number(row?.id ?? 0),
          code: row?.code ? String(row.code) : undefined,
          name: String(row?.name ?? row?.description ?? row?.code ?? "Unit measure"),
        }) satisfies FactusUnitMeasure,
    )
    .filter((row) => Number.isFinite(row.id) && row.id > 0);

  unitMeasuresCache[environment] = mapped;
  return mapped;
}

export async function getFactusAcquirerByDocument(
  environment: FactusEnvironment,
  input: {
    identificationDocumentId: string | number;
    identificationNumber: string | number;
  },
) {
  const params = new URLSearchParams({
    identification_document_id: String(input.identificationDocumentId).trim(),
    identification_number: String(input.identificationNumber).trim(),
  });
  const payload = await factusGetRequest<any>(
    environment,
    `/v1/dian/acquirer?${params.toString()}`,
  );

  const candidate =
    payload?.data?.data?.[0] ??
    payload?.data?.[0] ??
    payload?.data ??
    payload;

  if (!candidate || Array.isArray(candidate)) {
    return null;
  }

  const name = String(
    candidate?.name ??
      candidate?.names ??
      candidate?.company ??
      candidate?.legal_name ??
      "",
  ).trim();
  const email = String(candidate?.email ?? candidate?.mail ?? "").trim();

  if (!name && !email) {
    return null;
  }

  return {
    identificationDocumentId: String(
      candidate?.identification_document_id ?? input.identificationDocumentId,
    ).trim(),
    identificationNumber: String(
      candidate?.identification_number ??
        candidate?.identification ??
        input.identificationNumber,
    ).trim(),
    name: name || null,
    email: email || null,
  } satisfies FactusAcquirerData;
}

function extractDownloadBase64(data: any, format: "pdf" | "xml") {
  if (format === "pdf") {
    return (
      data?.pdf_base_64_encoded ??
      data?.pdf_base_64 ??
      data?.pdf_base64 ??
      null
    );
  }
  return (
    data?.xml_base_64_encoded ??
    data?.xml_base_64 ??
    data?.xml_base64 ??
    null
  );
}

export async function downloadFactusInvoiceDocument(
  environment: FactusEnvironment,
  number: string,
  format: "pdf" | "xml",
) {
  const safeNumber = encodeURIComponent(String(number).trim());
  const path =
    format === "pdf"
      ? `/v1/bills/download-pdf/${safeNumber}`
      : `/v1/bills/download-xml/${safeNumber}`;
  const payload = await factusGetRequest<any>(environment, path);
  const data = payload?.data ?? payload;
  const base64Content = extractDownloadBase64(data, format);

  if (!base64Content) {
    throw new Error(
      format === "pdf"
        ? "FACTUS_DOWNLOAD_PDF_EMPTY"
        : "FACTUS_DOWNLOAD_XML_EMPTY",
    );
  }

  return {
    fileName: String(
      data?.file_name ??
        `factura-${number}.${format === "pdf" ? "pdf" : "xml"}`,
    ),
    base64Content: String(base64Content),
  };
}

export async function deleteFactusInvoiceByReference(
  environment: FactusEnvironment,
  referenceCode: string,
) {
  const safeReference = encodeURIComponent(String(referenceCode).trim());
  const path = `/v1/bills/destroy/reference/${safeReference}`;
  const payload = await factusDeleteRequest<any>(environment, path);

  return {
    status: String(payload?.status ?? "OK"),
    message: String(payload?.message ?? "Factura eliminada"),
  };
}

export async function getFactusInvoiceByNumber(
  environment: FactusEnvironment,
  number: string,
) {
  const safeNumber = encodeURIComponent(String(number).trim());
  const path = `/v1/bills/show/${safeNumber}`;
  const payload = await factusGetRequest<any>(environment, path);

  return payload?.data ?? payload;
}

export function normalizeFactusError(error: unknown) {
  if (!error || typeof error !== "object") {
    return { code: "FACTUS_UNKNOWN_ERROR", message: "Unknown Factus error." };
  }

  const asError = error as any;
  const payload = asError.factusPayload;
  const apiCode =
    payload?.errors?.[0]?.code ||
    payload?.error?.code ||
    payload?.code ||
    asError.code;

  return {
    code: String(apiCode || "FACTUS_REQUEST_FAILED"),
    message:
      normalizeFactusErrorMessage(payload, asError.message || "Factus failed") ||
      "Factus failed",
  };
}

export async function searchFactusMunicipalities(
  environment: FactusEnvironment,
  search: string,
) {
  const token = await getAccessToken(environment);
  const query = encodeURIComponent(search.trim());
  const url = `${resolveBaseUrl(environment)}/v1/municipalities?name=${query}`;

  const response = await fetchWithTimeout(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = normalizeFactusErrorMessage(
      payload,
      `Factus municipalities failed (${response.status})`,
    );
    throw new Error(detail);
  }

  const rawList = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload)
      ? payload
      : [];

  return rawList
    .map((item: any) => ({
      id: Number(item?.id),
      code: item?.code ? String(item.code) : undefined,
      name: String(item?.name ?? ""),
      department:
        item?.department?.name ??
        item?.department_name ??
        item?.department ??
        undefined,
    }))
    .filter(
      (item: FactusMunicipality) =>
        Number.isFinite(item.id) && item.id > 0 && item.name.length > 0,
    ) as FactusMunicipality[];
}
