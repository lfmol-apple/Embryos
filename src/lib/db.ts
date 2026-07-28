import { PrismaClient } from "@/generated/prisma";
import { getSession } from "./session";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

// Base singleton — used for non-tenanted queries (Empresa, Usuario)
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ log: process.env.NODE_ENV === "development" ? ["error"] : [] });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

// Models that carry empresaId (all PIVE data models)
const TENANTED = new Set([
  "Cliente", "Doadora", "Touro", "SessaoPive",
  "EstoqueSemen", "EmbriaoCriopreservado", "Faturamento", "Despesa",
]);

const FILTER_OPS = new Set([
  "findMany", "findFirst", "findFirstOrThrow",
  "count", "aggregate", "groupBy",
  "updateMany", "deleteMany",
]);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function makeScopedDb(empresaId: number): any {
  return prisma.$extends({
    query: {
      $allModels: {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        async $allOperations({ model, operation, args, query }: any) {
          if (TENANTED.has(model)) {
            if (FILTER_OPS.has(operation)) {
              args.where = { empresaId, ...(args.where ?? {}) };
            } else if (operation === "create") {
              args.data = { empresaId, ...args.data };
            } else if (operation === "createMany") {
              args.data = Array.isArray(args.data)
                ? args.data.map((d: Record<string, unknown>) => ({ empresaId, ...d }))
                : { empresaId, ...args.data };
            } else if (operation === "upsert") {
              args.create = { empresaId, ...args.create };
            }
          }
          return query(args);
        },
      },
    },
  });
}

// Cache extended clients by empresaId (base pool is shared)
const scopedCache = new Map<number, PrismaClient>();

function getScopedDb(empresaId: number): PrismaClient {
  if (!scopedCache.has(empresaId)) {
    scopedCache.set(empresaId, makeScopedDb(empresaId) as PrismaClient);
  }
  return scopedCache.get(empresaId)!;
}

// Primary export: returns a Prisma client scoped to the session's empresa.
// Falls back to empresa 1 (Progene) during development if no session exists.
export async function getDb(): Promise<PrismaClient> {
  const session = await getSession();
  const empresaId = session.empresaId ?? 1;
  return getScopedDb(empresaId);
}
