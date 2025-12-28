export function maskEmail(email?: string | null) {
  if (!email) return "";
  const [name, domain] = email.split("@");
  if (!domain) return email;
  const maskedName =
    name.length > 2 ? name.slice(0, 2) + "*".repeat(name.length - 6) : name;
  const maskedDomain =
    domain.length > 5 ? domain.slice(0, 2) + "..." + domain.slice(-3) : domain;
  return `${maskedName}@${maskedDomain}`;
}
