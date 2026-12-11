import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createDatabase } from "../db/database.js";
import { createSchema } from "../db/schema.js";
import { ReminderError, ReminderService } from "./reminderService.js";

let database: ReturnType<typeof createDatabase>;
let service: ReminderService;

beforeEach(() => {
  database = createDatabase(":memory:");
  createSchema(database);
  service = new ReminderService(database);
});

afterEach(() => {
  database.close();
});

function insertTask(id: string, userId: string) {
  database
    .prepare("INSERT INTO tasks (id, user_id, title) VALUES (?, ?, ?)")
    .run(id, userId, "Comprar pão");
}

describe("ReminderService", () => {
  it("cria lembrete com horário futuro", () => {
    insertTask("task-1", "user-1");
    const reminder = service.create(
      "user-1",
      "task-1",
      "2030-01-01T10:00:00.000Z",
    );

    expect(reminder?.task_id).toBe("task-1");
    expect(reminder?.scheduled_at).toBe("2030-01-01T10:00:00.000Z");
  });

  it("rejeita horário passado ou atual", () => {
    const now = new Date("2030-01-01T10:00:00.000Z");

    expect(() =>
      service.validateScheduledAt("2029-12-31T10:00:00.000Z", now),
    ).toThrow(ReminderError);
    expect(() =>
      service.validateScheduledAt("2030-01-01T10:00:00.000Z", now),
    ).toThrow(ReminderError);
  });

  it("rejeita tarefa inexistente", () => {
    expect(() =>
      service.create("user-1", "missing", "2030-01-01T10:00:00.000Z"),
    ).toThrowError(
      expect.objectContaining({ status: 404, code: "task_not_found" }),
    );
  });

  it("impede dois lembretes para a mesma tarefa", () => {
    insertTask("task-1", "user-1");
    service.create("user-1", "task-1", "2030-01-01T10:00:00.000Z");

    expect(() =>
      service.create("user-1", "task-1", "2030-01-02T10:00:00.000Z"),
    ).toThrowError(
      expect.objectContaining({
        status: 409,
        code: "reminder_already_exists",
      }),
    );
  });

  it("não aceita tarefa pertencente a outro usuário", () => {
    insertTask("task-1", "user-1");

    expect(() =>
      service.create("user-2", "task-1", "2030-01-01T10:00:00.000Z"),
    ).toThrowError(
      expect.objectContaining({ status: 404, code: "task_not_found" }),
    );
  });
});
