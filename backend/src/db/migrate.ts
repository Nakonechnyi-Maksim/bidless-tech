import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

export async function runMigrations() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL не задан");
  }

  const pool = new Pool({ connectionString });
  const db = drizzle(pool);

  console.log("⏳ Применяем миграции...");
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("✅ Миграции применены");

  await pool.end();
}
