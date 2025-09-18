import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";

neonConfig.webSocketConstructor = ws;

const url = process.env.DATABASE_URL;
export const pool = url ? new Pool({ connectionString: url }) : undefined;
export const db = url ? drizzle({ client: pool!, schema }) : undefined;

export function requireDb() {
  if (!db) {
    throw new Error("Database not configured. Did you forget to provision a database?");
  }
  return db;
}
