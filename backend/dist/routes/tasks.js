import { Router } from "express";
import { randomUUID } from "node:crypto";
import { database } from "../db/database.js";
import { requireAuthenticatedUser } from "../middleware/auth.js";
export const taskRouter = Router();
function getTitle(value) {
    return typeof value === "string" ? value.trim() : "";
}
function getDescription(value) {
    return typeof value === "string" ? value.trim() : "";
}
function getCompleted(value) {
    return value === true || value === 1;
}
function getDueAt(value) {
    if (typeof value !== "string" || !value.trim()) {
        return null;
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        return null;
    }
    return parsed.toISOString();
}
function validateTitle(value, response) {
    const title = getTitle(value);
    if (!title || title.length > 120) {
        response.status(400).json({
            error: "Informe um título entre 1 e 120 caracteres.",
            code: "invalid_title",
        });
        return null;
    }
    return title;
}
taskRouter.get("/", requireAuthenticatedUser, (request, response) => {
    try {
        const tasks = database
            .prepare(`SELECT id, title, description, completed, due_at, created_at
         FROM tasks WHERE user_id = ? ORDER BY created_at ASC`)
            .all(request.session.userId);
        response.status(200).json(tasks);
    }
    catch (error) {
        console.error(error);
        response.status(500).json({
            error: "Não foi possível carregar as tarefas. Tente novamente.",
            code: "internal_error",
        });
    }
});
taskRouter.post("/", requireAuthenticatedUser, (request, response) => {
    const title = validateTitle(request.body.title, response);
    if (!title) {
        return;
    }
    const description = getDescription(request.body.description);
    if (description.length > 1000) {
        response.status(400).json({
            error: "A descrição pode ter no máximo 1000 caracteres.",
            code: "invalid_description",
        });
        return;
    }
    const dueAt = getDueAt(request.body.due_at);
    if (!dueAt) {
        response.status(400).json({
            error: "Selecione a data e hora de conclusão.",
            code: "invalid_due_at",
        });
        return;
    }
    const id = randomUUID();
    const createdAt = new Date().toISOString();
    database
        .prepare(`INSERT INTO tasks (
         id, user_id, title, description, completed, due_at, created_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?)`)
        .run(id, request.session.userId, title, description, 0, dueAt, createdAt);
    response.status(201).json({
        id,
        title,
        description,
        completed: false,
        due_at: dueAt,
        created_at: createdAt,
    });
});
taskRouter.put("/:id", requireAuthenticatedUser, (request, response) => {
    const title = validateTitle(request.body.title, response);
    if (!title) {
        return;
    }
    const description = getDescription(request.body.description);
    if (description.length > 1000) {
        response.status(400).json({
            error: "A descrição pode ter no máximo 1000 caracteres.",
            code: "invalid_description",
        });
        return;
    }
    const dueAt = getDueAt(request.body.due_at);
    if (!dueAt) {
        response.status(400).json({
            error: "Selecione a data e hora de conclusão.",
            code: "invalid_due_at",
        });
        return;
    }
    const completed = getCompleted(request.body.completed);
    const result = database
        .prepare(`UPDATE tasks
       SET title = ?, description = ?, completed = ?, due_at = ?
       WHERE id = ? AND user_id = ?`)
        .run(title, description, completed ? 1 : 0, dueAt, request.params.id, request.session.userId);
    if (result.changes === 0) {
        response.status(404).json({
            error: "Tarefa não encontrada.",
            code: "task_not_found",
        });
        return;
    }
    const updatedTask = database
        .prepare(`SELECT id, title, description, completed, due_at, created_at
       FROM tasks WHERE id = ? AND user_id = ?`)
        .get(request.params.id, request.session.userId);
    response.status(200).json(updatedTask);
});
taskRouter.delete("/:id", requireAuthenticatedUser, (request, response) => {
    const result = database
        .prepare("DELETE FROM tasks WHERE id = ? AND user_id = ?")
        .run(request.params.id, request.session.userId);
    if (result.changes === 0) {
        response.status(404).json({
            error: "Tarefa não encontrada.",
            code: "task_not_found",
        });
        return;
    }
    response.status(204).send();
});
