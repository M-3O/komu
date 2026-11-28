import { defineConfig } from "prisma/config";
import { integrationDatabaseUrl } from "./integration-database";

// The application's Prisma config loads dotenv. This CLI process uses only
// the explicit disposable target, including when preparing an empty database.
process.env.DATABASE_URL = integrationDatabaseUrl(process.env);
export default defineConfig({
  schema: "../../prisma/schema.prisma",
  migrations: { path: "../../prisma/migrations" },
});
