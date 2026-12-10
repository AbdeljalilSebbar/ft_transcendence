import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const adapter = new PrismaMariaDb(
  process.env.DATABASE_URL || "mysql://localhost:3306/ft_transcendence"
);

const globalForPrisma = globalThis as unknown as {
  prisma: (PrismaClient & { user: any }) | undefined;
};

const rawPrisma =
  globalForPrisma.prisma ??
  new PrismaClient({ adapter });

export const prisma = new Proxy(rawPrisma, {
  get(target, prop, receiver) {
    if (prop === "user") {
      return (target as any).users;
    }
    return Reflect.get(target, prop, receiver);
  },
}) as PrismaClient & { user: typeof rawPrisma.users };

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
