import { randomBytes } from "node:crypto";
import { integrationDatabaseUrl } from "./integration-database";

// Vitest executes setupFiles before importing the test or its Prisma consumers.
process.env.DATABASE_URL = integrationDatabaseUrl(process.env);
process.env.AUTH_SECRET = randomBytes(32).toString("hex");
