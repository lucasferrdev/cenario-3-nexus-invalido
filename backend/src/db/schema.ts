import type Database from "better-sqlite3";

export function createSchema(database: Database.Database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      completed INTEGER NOT NULL DEFAULT 0,
      due_at TEXT,
      priority TEXT NOT NULL DEFAULT 'medium',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS reminders (
      id TEXT PRIMARY KEY,
      task_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      scheduled_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (user_id, task_id),
      FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS reminders_user_id_idx ON reminders(user_id);
  `);

  const taskColumns = database
    .prepare("PRAGMA table_info(tasks)")
    .all() as Array<{ name: string }>;
  const columnNames = new Set(taskColumns.map((column) => column.name));

  if (!columnNames.has("description")) {
    database.exec("ALTER TABLE tasks ADD COLUMN description TEXT NOT NULL DEFAULT ''");
  }
  if (!columnNames.has("completed")) {
    database.exec("ALTER TABLE tasks ADD COLUMN completed INTEGER NOT NULL DEFAULT 0");
  }
  if (!columnNames.has("due_at")) {
    database.exec("ALTER TABLE tasks ADD COLUMN due_at TEXT");
  }
  if (!columnNames.has("priority")) {
    database.exec(
      "ALTER TABLE tasks ADD COLUMN priority TEXT NOT NULL DEFAULT 'medium'",
    );
  }

  database.exec(`
    UPDATE tasks
    SET priority = 'medium'
    WHERE priority IS NULL OR priority NOT IN ('high', 'medium', 'low')
  `);
}
