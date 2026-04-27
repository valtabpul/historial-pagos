import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;

// Configuramos el pool de conexiones a Postgres
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

// Creamos una función que instancia el cliente estándar (no el de edge)
const prismaClientSingleton = () => {
  return new PrismaClient({ adapter });
};

// Evitamos que Next.js abra infinitas conexiones en desarrollo
declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>;
}

const prisma = globalThis.prisma ?? prismaClientSingleton();

export default prisma;

if (process.env.NODE_ENV !== "production") globalThis.prisma = prisma;