import { integrationDatabaseUrl, INTEGRATION_GUILD_DISCORD_ID } from "../src/test/integration-database";

async function prepare() {
  const datasourceUrl = integrationDatabaseUrl(process.env);
  const { PrismaClient } = await import("@prisma/client");
  const db = new PrismaClient({ datasourceUrl });
  try {
    await db.$transaction(async (tx) => {
      const guild = await tx.guild.upsert({
        where: { discordId: INTEGRATION_GUILD_DISCORD_ID },
        create: { discordId: INTEGRATION_GUILD_DISCORD_ID, name: "Integration fixture" },
        update: {},
      });
      const account = { guildId: guild.id, provider: "TWITCH" as const, providerUserId: "integration-fixture" };
      await tx.streamingAccount.upsert({
        where: { guildId_provider_providerUserId: account },
        create: { ...account, username: "integration-fixture" },
        update: {},
      });
    });
  } finally {
    await db.$disconnect();
  }
}

prepare().then(() => console.log("Integration fixtures ready."));
