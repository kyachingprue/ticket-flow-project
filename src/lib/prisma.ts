import { PrismaClient } from "@prisma/client";
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function getDatasourceUrl() {
  const configuredUrl = process.env.DATABASE_URL;
  if (!configuredUrl) return undefined;

  const url = new URL(configuredUrl);
  const poolSettings = [
    ["connection_limit", "PRISMA_CONNECTION_LIMIT", "10"],
    ["pool_timeout", "PRISMA_POOL_TIMEOUT", "20"]
  ] as const;
  for (const [parameter, environmentVariable, defaultValue] of poolSettings) {
    const environmentValue = process.env[environmentVariable]?.trim();
    if (environmentValue) {
      url.searchParams.set(parameter, environmentValue);
    } else if (!url.searchParams.has(parameter)) {
      url.searchParams.set(parameter, defaultValue);
    }
  }

  const connectTimeout = Number(url.searchParams.get("connect_timeout"));
  if (!Number.isFinite(connectTimeout) || connectTimeout < 15) {
    url.searchParams.set("connect_timeout", "15");
  }
  return url.toString();
}

function createPrismaClient() {
  const datasourceUrl = getDatasourceUrl();
  if (!datasourceUrl) return new PrismaClient();
  return new PrismaClient({ datasources: { db: { url: datasourceUrl } } });
}

export const db = globalForPrisma.prisma ?? createPrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
