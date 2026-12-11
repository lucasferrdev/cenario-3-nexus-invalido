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
    function getPriority(value) {
        if (value === "high" || value === "medium" || value === "low") {
            return value;
        }
        return null;
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        return null;
    }
    return parsed.toISOString();
}
function getPriority(value) {
    if (value === "high" || value === "medium" || value === "low") {
        return value;
    }
    return null;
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
        const priorityParam = request.query.priority;
        const priority = priorityParam === undefined ? null : getPriority(priorityParam);
        if (priorityParam !== undefined && !priority) {
            response.status(400).json({
                error: "Prioridade inválida.",
                code: "invalid_priority",
            });
            return;
        }
        const priorityFilter = priority
            ? "AND priority = ?"
            : "";
        const parameters = priority
            ? [request.session.userId, priority]
            : [request.session.userId];
        const tasks = database
            .prepare(`SELECT id, title, description, completed, due_at, priority, created_at
         FROM tasks
         WHERE user_id = ? ${priorityFilter}
         ORDER BY CASE priority
                    WHEN 'high' THEN 1
                    WHEN 'medium' THEN 2
                    WHEN 'low' THEN 3
                    ELSE 4
                  END,
                  created_at ASC`)
            .all(...parameters);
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
    const priorityValue = request.body.priority;
    const priority = priorityValue === undefined ? "medium" : getPriority(priorityValue);
    if (!priority) {
        response.status(400).json({
            error: "Prioridade inválida.",
            code: "invalid_priority",
        });
        return;
    }
    const id = randomUUID();
    const createdAt = new Date().toISOString();
    database
        .prepare(`INSERT INTO tasks (
         id, user_id, title, description, completed, due_at, priority, created_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
        .run(id, request.session.userId, title, description, 0, dueAt, priority, createdAt);
    response.status(201).json({
        id,
        title,
        description,
        completed: false,
        due_at: dueAt,
        priority,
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
    const priority = getPriority(request.body.priority);
    if (!priority) {
        response.status(400).json({
            error: "Prioridade inválida.",
            code: "invalid_priority",
        });
        return;
    }
    const completed = getCompleted(request.body.completed);
    const result = database
        .prepare(`UPDATE tasks
       SET title = ?, description = ?, completed = ?, due_at = ?, priority = ?
       WHERE id = ? AND user_id = ?`)
        .run(title, description, completed ? 1 : 0, dueAt, priority, request.params.id, request.session.userId);
    if (result.changes === 0) {
        response.status(404).json({
            error: "Tarefa não encontrada.",
            code: "task_not_found",
        });
        return;
    }
    const updatedTask = database
        .prepare(`SELECT id, title, description, completed, due_at, priority, created_at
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
