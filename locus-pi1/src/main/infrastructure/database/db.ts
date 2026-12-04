import { app } from "electron";
import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import fs from "fs";
import path from "path";
import { initializeDatabase } from "./initializeDatabase";

export class DatabaseConnection {
  private static instance: DatabaseConnection | null = null;
  readonly databasePath: string;
  readonly client: ReturnType<typeof createClient>;
  readonly db: ReturnType<typeof drizzle>;

  private constructor() {
    let basePath = "";
    try {
      basePath = app && app.getPath ? app.getPath("userData") : path.join(process.cwd(), "test-userdata");
    } catch {
      basePath = path.join(process.cwd(), "test-userdata");
    }
    this.databasePath = path.join(basePath, "database.db");
    this.client = createClient({ url: `file:${this.databasePath}` });
    this.db = drizzle(this.client);
  }

  static getInstance(): DatabaseConnection {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new DatabaseConnection();
    }
    return DatabaseConnection.instance;
  }
}

const databaseConnection = DatabaseConnection.getInstance();
export const client = databaseConnection.client;
export const db = databaseConnection.db;

async function initializeWithFinanceBackup(): Promise<void> {
  if (fs.existsSync(databaseConnection.databasePath)) {
    const existingPaymentsTable = await databaseConnection.client.execute(
      "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'property_payments'",
    );
    const existingFinanceSettings = await databaseConnection.client.execute(
      "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'financial_settings'",
    );
    if (existingPaymentsTable.rows.length > 0 && existingFinanceSettings.rows.length === 0) {
      const backupPath = `${databaseConnection.databasePath}.before-finance-${Date.now()}.bak`;
      const escapedBackupPath = backupPath.replace(/'/g, "''");
      await databaseConnection.client.execute(`VACUUM INTO '${escapedBackupPath}'`);
    }
  }
  await initializeDatabase(databaseConnection.client);
}

export const databaseReady = initializeWithFinanceBackup();
