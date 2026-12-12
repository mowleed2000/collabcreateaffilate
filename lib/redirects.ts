/** Relative in-app paths only. Blocks protocol-relative and absolute URLs. */
export function safeNext(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith("/")) return null;
  if (value.startsWith("//")) return null;
  if (value.startsWith("/\\")) return null;
  if (value.includes("://")) return null;
  if (value.includes("\\")) return null;
  return value;
}
