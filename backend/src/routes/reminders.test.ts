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

function insertTask(id: string, userId: string) {
  database
    .prepare("INSERT INTO tasks (id, user_id, title) VALUES (?, ?, ?)")
    .run(id, userId, "Comprar pão");
}

async function authenticate(userId: string) {
  const agent = request.agent(app);
  await agent.post("/api/test/session").send({ user_id: userId }).expect(204);
  return agent;
}

describe("rotas de lembrete", () => {
  it("cria, consulta, edita e remove lembrete do usuário autenticado", async () => {
    insertTask("task-1", "user-1");
    const agent = await authenticate("user-1");

    const created = await agent
      .post("/api/reminders")
      .send({
        task_id: "task-1",
        scheduled_at: "2030-01-01T10:00:00.000Z",
      })
      .expect(201);

    expect(created.body.task_id).toBe("task-1");
    expect(created.body.id).toBeTruthy();

    const listed = await agent.get("/api/reminders").expect(200);
    expect(listed.body).toHaveLength(1);

    await agent
      .put(`/api/reminders/${created.body.id}`)
      .send({ scheduled_at: "2030-01-02T10:00:00.000Z" })
      .expect(200);

    await agent.delete(`/api/reminders/${created.body.id}`).expect(204);
    await agent.get("/api/reminders").expect(200, []);
  });

  it("isola lembretes entre usuários", async () => {
    insertTask("task-1", "user-1");
    insertTask("task-2", "user-2");
    const userOne = await authenticate("user-1");
    const userTwo = await authenticate("user-2");

    await userOne
      .post("/api/reminders")
      .send({
        task_id: "task-1",
        scheduled_at: "2030-01-01T10:00:00.000Z",
      })
      .expect(201);

    await userTwo.get("/api/reminders").expect(200, []);
  });

  it("retorna 401 sem sessão", async () => {
    await request(app).get("/api/reminders").expect(401);
  });

  it("permite requisição do frontend com credenciais", async () => {
    await request(app)
      .get("/api/reminders")
      .set("Origin", "http://localhost:5173")
      .expect(401)
      .expect("Access-Control-Allow-Origin", "http://localhost:5173")
      .expect("Access-Control-Allow-Credentials", "true");
  });
});
