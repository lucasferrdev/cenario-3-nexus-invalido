import { afterEach, describe, expect, it } from "vitest";
import { createDatabase } from "./database.js";
import { createSchema } from "./schema.js";

const databases: Array<ReturnType<typeof createDatabase>> = [];

afterEach(() => {
  for (const database of databases.splice(0)) {
    database.close();
  }
});

describe("schema de lembrete", () => {
  it("remove o lembrete ao excluir a tarefa", () => {
    const database = createDatabase(":memory:");
    databases.push(database);
    createSchema(database);

    database
      .prepare("INSERT INTO tasks (id, user_id, title) VALUES (?, ?, ?)")
      .run("task-1", "user-1", "Comprar pão");
    database
      .prepare(
        `INSERT INTO reminders (id, task_id, user_id, scheduled_at)
         VALUES (?, ?, ?, ?)`,
      )
      .run(
        "reminder-1",
        "task-1",
        "user-1",
        "2030-01-01T10:00:00.000Z",
      );

    database.prepare("DELETE FROM tasks WHERE id = ?").run("task-1");

    expect(
      database.prepare("SELECT id FROM reminders WHERE id = ?").get("reminder-1"),
    ).toBeUndefined();
  });

  it("migra tarefas antigas para prioridade média", () => {
    const database = createDatabase(":memory:");
    databases.push(database);
    database.exec(`
      CREATE TABLE tasks (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        title TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
    database
      .prepare("INSERT INTO tasks (id, user_id, title) VALUES (?, ?, ?)")
      .run("task-old", "user-1", "Tarefa antiga");

    createSchema(database);

    expect(
      database
        .prepare("SELECT priority FROM tasks WHERE id = ?")
        .get("task-old"),
    ).toEqual({ priority: "medium" });
  });
});
