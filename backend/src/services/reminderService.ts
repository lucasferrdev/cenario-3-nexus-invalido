import type Database from "better-sqlite3";
import { randomUUID } from "node:crypto";

export type ReminderStatus = "pending" | "sent";

export interface Reminder {
  id: string;
  task_id: string;
  task_title: string;
  scheduled_at: string;
  status: ReminderStatus;
}

export class ReminderError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
  ) {
    super(message);
  }
}

export class ReminderService {
  constructor(private readonly database: Database.Database) {}

  validateScheduledAt(value: string, now = new Date()) {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime()) || parsed.getTime() <= now.getTime()) {
      throw new ReminderError(
        "Escolha uma data e hora futuras.",
        400,
        "invalid_scheduled_at",
      );
    }
    return parsed.toISOString();
  }

  assertTaskOwnedByUser(taskId: string, userId: string) {
    const task = this.database
      .prepare("SELECT id FROM tasks WHERE id = ? AND user_id = ?")
      .get(taskId, userId);

    if (!task) {
      throw new ReminderError(
        "Tarefa não encontrada.",
        404,
        "task_not_found",
      );
    }
  }

  assertNoReminderForTask(taskId: string, userId: string) {
    const reminder = this.database
      .prepare(
        "SELECT id FROM reminders WHERE task_id = ? AND user_id = ?",
      )
      .get(taskId, userId);

    if (reminder) {
      throw new ReminderError(
        "Esta tarefa já possui um lembrete.",
        409,
        "reminder_already_exists",
      );
    }
  }

  create(userId: string, taskId: string, scheduledAt: string) {
    if (!taskId) {
      throw new ReminderError("Selecione uma tarefa.", 400, "task_required");
    }

    const normalizedSchedule = this.validateScheduledAt(scheduledAt);
    this.assertTaskOwnedByUser(taskId, userId);
    this.assertNoReminderForTask(taskId, userId);

    const id = randomUUID();
    this.database
      .prepare(
        `INSERT INTO reminders (id, task_id, user_id, scheduled_at)
         VALUES (?, ?, ?, ?)`,
      )
      .run(id, taskId, userId, normalizedSchedule);

    return this.getById(id, userId);
  }

  list(userId: string): Reminder[] {
    return this.database
      .prepare(
        `SELECT r.id, r.task_id, t.title AS task_title,
                r.scheduled_at, r.status
         FROM reminders r
         JOIN tasks t ON t.id = r.task_id
         WHERE r.user_id = ?
         ORDER BY r.scheduled_at ASC`,
      )
      .all(userId) as Reminder[];
  }

  update(id: string, userId: string, scheduledAt: string) {
    const normalizedSchedule = this.validateScheduledAt(scheduledAt);
    const existing = this.getById(id, userId);
    if (!existing) {
      throw new ReminderError("Lembrete não encontrado.", 404, "not_found");
    }

    this.database
      .prepare(
        `UPDATE reminders
         SET scheduled_at = ?, status = 'pending', updated_at = CURRENT_TIMESTAMP
         WHERE id = ? AND user_id = ?`,
      )
      .run(normalizedSchedule, id, userId);

    return this.getById(id, userId);
  }

  remove(id: string, userId: string) {
    const result = this.database
      .prepare("DELETE FROM reminders WHERE id = ? AND user_id = ?")
      .run(id, userId);

    if (result.changes === 0) {
      throw new ReminderError("Lembrete não encontrado.", 404, "not_found");
    }
  }

  private getById(id: string, userId: string): Reminder | undefined {
    return this.database
      .prepare(
        `SELECT r.id, r.task_id, t.title AS task_title,
                r.scheduled_at, r.status
         FROM reminders r
         JOIN tasks t ON t.id = r.task_id
         WHERE r.id = ? AND r.user_id = ?`,
      )
      .get(id, userId) as Reminder | undefined;
  }
}
