import { Router, type Response } from "express";
import { database } from "../db/database.js";
import { requireAuthenticatedUser } from "../middleware/auth.js";
import {
  ReminderError,
  ReminderService,
} from "../services/reminderService.js";

export const reminderRouter = Router();
const reminderService = new ReminderService(database);

function sendReminderError(
  error: unknown,
  response: Response,
  fallbackMessage = "Não foi possível salvar o lembrete. Tente novamente.",
) {
  if (error instanceof ReminderError) {
    response.status(error.status).json({
      error: error.message,
      code: error.code,
    });
    return;
  }

  console.error(error);
  response.status(500).json({
    error: fallbackMessage,
    code: "internal_error",
  });
}

reminderRouter.post(
  "/",
  requireAuthenticatedUser,
  (request, response) => {
    try {
      const userId = request.session.userId!;
      const taskId =
        typeof request.body.task_id === "string" ? request.body.task_id : "";
      const scheduledAt =
        typeof request.body.scheduled_at === "string"
          ? request.body.scheduled_at
          : "";
      const reminder = reminderService.create(userId, taskId, scheduledAt);
      response.status(201).json(reminder);
    } catch (error) {
      sendReminderError(error, response);
    }
  },
);

reminderRouter.get(
  "/",
  requireAuthenticatedUser,
  (request, response) => {
    try {
      const reminders = reminderService.list(request.session.userId!);
      response.status(200).json(reminders);
    } catch (error) {
      sendReminderError(
        error,
        response,
        "Não foi possível carregar os lembretes. Tente novamente.",
      );
    }
  },
);

reminderRouter.put(
  "/:id",
  requireAuthenticatedUser,
  (request, response) => {
    try {
      const scheduledAt =
        typeof request.body.scheduled_at === "string"
          ? request.body.scheduled_at
          : "";
      const reminder = reminderService.update(
        request.params.id,
        request.session.userId!,
        scheduledAt,
      );
      response.status(200).json(reminder);
    } catch (error) {
      sendReminderError(error, response);
    }
  },
);

reminderRouter.delete(
  "/:id",
  requireAuthenticatedUser,
  (request, response) => {
    try {
      reminderService.remove(request.params.id, request.session.userId!);
      response.status(204).send();
    } catch (error) {
      sendReminderError(error, response);
    }
  },
);
