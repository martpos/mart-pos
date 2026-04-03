export function maskPhone(phone: string | null | undefined) {
  if (!phone) return "-";
  const clean = String(phone).replace(/\s+/g, "");
  if (clean.length <= 4) return "****";
  return `${"*".repeat(Math.max(clean.length - 4, 2))}${clean.slice(-4)}`;
}

export function maskEmail(email: string | null | undefined) {
  if (!email) return "-";
  const value = String(email).toLowerCase();
  const [local, domain] = value.split("@");
  if (!local || !domain) return "***@***";
  const safeLocal = `${local.slice(0, 1)}***`;

  const domainParts = domain.split(".");
  const domainName = domainParts[0] || "***";
  const tld = domainParts.slice(1).join(".");

  return `${safeLocal}@${domainName.slice(0, 1)}***${tld ? `.${tld}` : ""}`;
}

export function maskDocumentId(documentId: string | null | undefined) {
  if (!documentId) return "-";
  const clean = String(documentId).replace(/\s+/g, "");
  if (clean.length <= 3) return "***";
  return `${"*".repeat(Math.max(clean.length - 3, 2))}${clean.slice(-3)}`;
}
