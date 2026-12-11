import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { createSchema } from "./schema.js";
export function createDatabase(path = process.env.DATABASE_PATH ?? "./data/app.sqlite") {
    mkdirSync(dirname(path), { recursive: true });
    const database = new Database(path);
    database.pragma("foreign_keys = ON");
    return database;
}
export const database = createDatabase();
createSchema(database);
