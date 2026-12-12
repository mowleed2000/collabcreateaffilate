export function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value?.trim()) {
    throw new Error(`Missing environment variable ${name}. Copy .env.example to .env and fill it in.`);
  }
  return value.trim();
}

export function baseUrl(): string {
  return requiredEnv("BASE_URL").replace(/\/$/, "");
}

/** Secure cookies only when the configured origin is HTTPS. `next start` is production even on http://localhost. */
export function cookiesAreSecure(): boolean {
  return baseUrl().startsWith("https://");
}
