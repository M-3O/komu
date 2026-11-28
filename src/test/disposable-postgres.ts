/** Check the effective destination before passing a test URL to Prisma. */
export function disposablePostgresUrl(value: string | undefined, database: string): string | null {
  if (!value || /\s|%(?![\da-f]{2})/i.test(value)) return null;
  let url: URL;
  try {
    url = new URL(value);
    if (decodeURIComponent(url.pathname.slice(1)) !== database) return null;
    url.pathname = "/" + database;
  } catch {
    return null;
  }
  if (!["postgres:", "postgresql:"].includes(url.protocol)) return null;
  if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname.toLowerCase())) return null;
  if (!url.username || url.hash) return null;

  const allowed = ["schema", "sslmode", "connection_limit", "pool_timeout", "connect_timeout"];
  for (const [key, parameter] of url.searchParams) {
    if (!allowed.includes(key) || url.searchParams.getAll(key).length !== 1) return null;
    if (key === "schema" && parameter !== "public") return null;
    if (key === "sslmode" && parameter !== "disable") return null;
  }
  return url.href;
}
