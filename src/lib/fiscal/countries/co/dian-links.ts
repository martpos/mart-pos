export function buildDianDocumentUrl(
  fiscalUid: string,
  environment?: string | null,
) {
  const baseUrl =
    environment === "production"
      ? "https://catalogo-vpfe.dian.gov.co/User/SearchDocument"
      : "https://catalogo-vpfe-hab.dian.gov.co/User/SearchDocument";

  const params = new URLSearchParams({ DocumentKey: fiscalUid });

  return `${baseUrl}?${params.toString()}`;
}
