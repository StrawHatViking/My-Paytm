// packages/db/index.ts
import { PrismaClient } from "./generated/prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";

// 1. Create the database connection pool using the standard 'pg' driver
const connectionString = `${process.env.DATABASE_URL}`;
const pool = new Pool({ connectionString });

// 2. Wrap the pool in the Prisma adapter
const adapter = new PrismaPg(pool);

// 3. Create the Prisma Client instance using the adapter
const prismaClientSingleton = () => {
  return new PrismaClient({ adapter });
};

// 4. Ensure the instance is cached in development to prevent connection exhaustion
declare global {
  var prismaGlobal: undefined | ReturnType<typeof prismaClientSingleton>;
}

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton();

export default prisma;
export * from "@prisma/client"; // Export types so your apps can use them

if (process.env.NODE_ENV !== "production") globalThis.prismaGlobal = prisma;
