import { describe, expect, it } from "vitest";
import { integrationDatabaseUrl } from "./integration-database";

const database = "komu_integration_disposable";
const url = `postgresql://fixture@127.0.0.1:5432/${database}`;
const environment = { KOMU_INTEGRATION_DATABASE_URL: url };

describe("general integration database selection", () => {
  it.each(["127.0.0.1", "localhost", "[::1]"])("accepts the disposable database on %s", host => {
    const value = url.replace("127.0.0.1", host) + "?schema=public&sslmode=disable";
    expect(integrationDatabaseUrl({ KOMU_INTEGRATION_DATABASE_URL: value })).toBe(value);
  });

  it.each([
    "DATABASE_URL", "KOMU_DATABASE_TARGET", "KOMU_PRODUCTION_DATABASE_URL",
    "KOMU_NEON_TEST_DATABASE_URL", "KOMU_TIKTOK_DATABASE_URL",
  ])("rejects an inherited %s", key => {
    expect(() => integrationDatabaseUrl({ ...environment, [key]: url })).toThrow(`Unset ${key} `);
  });

  it("rejects production even with a valid disposable target", () => {
    expect(() => integrationDatabaseUrl({ ...environment, NODE_ENV: "production" })).toThrow("production mode");
  });

  it.each([undefined, "", "invalid", url.replace("127.0.0.1", "remote.invalid"),
    url.replace(database, "app"), url.replace("postgresql:", "https:"),
    url + "?host=remote.invalid", url + "?schema=private",
    url + "?schema=public&schema=public", url + "?options=private-marker",
  ])("rejects a missing or invalid URL (case %#) without logging its value", value => {
    expect(() => integrationDatabaseUrl({ KOMU_INTEGRATION_DATABASE_URL: value }))
      .toThrow(/^Set KOMU_INTEGRATION_DATABASE_URL to a loopback PostgreSQL URL for komu_integration_disposable \(public schema\)\.$/);
  });
});
