export function isIgnorableNavigationError(error: unknown): boolean {
  const message =
    typeof error === "string"
      ? error
      : (error as { message?: string } | null)?.message || "";

  const normalized = String(message).toLowerCase();

  return (
    normalized.includes("an unexpected response was received from the server") ||
    normalized.includes("aborterror") ||
    normalized.includes("the operation was aborted") ||
    normalized.includes("the user aborted a request")
  );
}
