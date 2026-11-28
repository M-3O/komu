import { disposablePostgresUrl } from "./disposable-postgres";

export const INTEGRATION_GUILD_DISCORD_ID = "999000000000800000";
const conflictingSettings = [
  "DATABASE_URL",
  "KOMU_DATABASE_TARGET",
  "KOMU_NEON_TEST_DATABASE_URL",
  "KOMU_PRODUCTION_DATABASE_URL",
  "KOMU_TIKTOK_DATABASE_URL",
];

export function integrationDatabaseUrl(env: Readonly<Record<string, string | undefined>>): string {
  if (env.NODE_ENV === "production") throw new Error("Integration tests cannot run in production mode.");
  for (const key of conflictingSettings) {
    if (env[key] !== undefined) throw new Error(`Unset ${key} in the integration test shell.`);
  }
  const url = disposablePostgresUrl(env.KOMU_INTEGRATION_DATABASE_URL, "komu_integration_disposable");
  if (!url) {
    throw new Error("Set KOMU_INTEGRATION_DATABASE_URL to a loopback PostgreSQL URL for komu_integration_disposable (public schema).");
  }
  return url;
}
