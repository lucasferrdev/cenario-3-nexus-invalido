import { vi } from "vitest";

vi.hoisted(() => {
  process.env.NODE_ENV = "test";
  process.env.SESSION_SECRET = "test-session-secret";
  process.env.FRONTEND_ORIGIN = "http://localhost:5173";
});

import request from "supertest";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { app } from "../app.js";
import { database } from "../db/database.js";

beforeEach(() => {
  database.exec("DELETE FROM reminders; DELETE FROM tasks;");
});

afterEach(() => {
  database.exec("DELETE FROM reminders; DELETE FROM tasks;");
});

async function authenticate(userId: string) {
  const agent = request.agent(app);
  await agent.post("/api/test/session").send({ user_id: userId }).expect(204);
  return agent;
}

describe("rotas de tarefas", () => {
  it("cria, lista, edita e remove uma tarefa", async () => {
    const agent = await authenticate("user-1");

    const created = await agent
      .post("/api/tasks")
      .send({
        title: "Comprar pão",
        description: "Ir ao mercado",
        completed: true,
        due_at: "2030-01-02T10:00:00.000Z",
        priority: "high",
      })
      .expect(201);
    expect(created.body.completed).toBe(false);
    expect(created.body.priority).toBe("high");
    expect(created.body.created_at).toBeTruthy();

    await agent
      .put(`/api/tasks/${created.body.id}`)
      .send({
        title: "Comprar pão e leite",
        description: "Ir ao mercado pela manhã",
        completed: true,
        due_at: "2030-01-03T10:00:00.000Z",
        priority: "low",
      })
      .expect(200);

    await agent
      .get("/api/tasks")
      .expect(200)
      .then((response) => {
        expect(response.body).toHaveLength(1);
        expect(response.body[0]).toMatchObject({
          id: created.body.id,
          title: "Comprar pão e leite",
          description: "Ir ao mercado pela manhã",
          completed: 1,
          due_at: "2030-01-03T10:00:00.000Z",
          priority: "low",
        });
        expect(response.body[0].created_at).toBeTruthy();
      });

    await agent.delete(`/api/tasks/${created.body.id}`).expect(204);
    await agent.get("/api/tasks").expect(200, []);
  });

  it("isola tarefas entre usuários", async () => {
    const userOne = await authenticate("user-1");
    const userTwo = await authenticate("user-2");

    const created = await userOne
      .post("/api/tasks")
      .send({
        title: "Tarefa privada",
        due_at: "2030-01-02T10:00:00.000Z",
      })
      .expect(201);

    await userTwo.get("/api/tasks").expect(200, []);
    await userTwo
      .put(`/api/tasks/${created.body.id}`)
      .send({
        title: "Alteração indevida",
        due_at: "2030-01-03T10:00:00.000Z",
        priority: "medium",
      })
      .expect(404);
  });

  it("valida título vazio", async () => {
    const agent = await authenticate("user-1");
    await agent.post("/api/tasks").send({ title: " " }).expect(400);
  });

  it("valida descrição longa", async () => {
    const agent = await authenticate("user-1");
    await agent
      .post("/api/tasks")
      .send({ title: "Tarefa", description: "a".repeat(1001) })
      .expect(400);
  });

  it("valida data de conclusão", async () => {
    const agent = await authenticate("user-1");
    await agent
      .post("/api/tasks")
      .send({ title: "Tarefa", due_at: "data-inválida" })
      .expect(400);
  });

  it("valida, ordena e filtra prioridades", async () => {
    const agent = await authenticate("user-1");

    await agent
      .post("/api/tasks")
      .send({
        title: "Baixa",
        due_at: "2030-01-02T10:00:00.000Z",
        priority: "low",
      })
      .expect(201);
    await agent
      .post("/api/tasks")
      .send({
        title: "Alta",
        due_at: "2030-01-02T10:00:00.000Z",
        priority: "high",
      })
      .expect(201);
    await agent
      .post("/api/tasks")
      .send({
        title: "Média",
        due_at: "2030-01-02T10:00:00.000Z",
      })
      .expect(201);

    const ordered = await agent.get("/api/tasks").expect(200);
    expect(ordered.body.map((task: { title: string }) => task.title)).toEqual([
      "Alta",
      "Média",
      "Baixa",
    ]);

    const filtered = await agent
      .get("/api/tasks?priority=high")
      .expect(200);
    expect(filtered.body).toHaveLength(1);
    expect(filtered.body[0].priority).toBe("high");

    await agent
      .post("/api/tasks")
      .send({
        title: "Inválida",
        due_at: "2030-01-02T10:00:00.000Z",
        priority: "urgent",
      })
      .expect(400);
    await agent.get("/api/tasks?priority=urgent").expect(400);
  });
});
