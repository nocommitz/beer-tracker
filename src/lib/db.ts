import type { SQLiteDatabase } from 'expo-sqlite';

export type Drink = {
  id: number;
  ts: number;
  cost: number | null;
  currency: string | null;
};

export async function migrateDb(db: SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS drinks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ts INTEGER NOT NULL,
      cost REAL,
      currency TEXT
    );
    CREATE INDEX IF NOT EXISTS drinks_ts ON drinks (ts);
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);
}
