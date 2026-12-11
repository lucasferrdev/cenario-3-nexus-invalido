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
  database.exec("DELETE FROM users;");
});

afterEach(() => {
  database.exec("DELETE FROM users;");
});

describe("rotas de autenticação", () => {
  it("cadastra, mantém a sessão e faz logout", async () => {
    const agent = request.agent(app);

    await agent
      .post("/api/auth/register")
      .send({ email: "Pessoa@Exemplo.com", password: "senha-segura" })
      .expect(201);

    await agent.get("/api/auth/session").expect(200);
    await agent.post("/api/auth/logout").expect(204);
    await agent.get("/api/auth/session").expect(401);
  });

  it("entra com e-mail e senha cadastrados", async () => {
    const agent = request.agent(app);
    await agent
      .post("/api/auth/register")
      .send({ email: "pessoa@example.com", password: "senha-segura" })
      .expect(201);
    await agent.post("/api/auth/logout").expect(204);

    await agent
      .post("/api/auth/login")
      .send({ email: "PESSOA@example.com", password: "senha-segura" })
      .expect(200);
  });

  it("não revela qual credencial está incorreta", async () => {
    await request(app)
      .post("/api/auth/login")
      .send({ email: "pessoa@example.com", password: "senha-segura" })
      .expect(401, {
        error: "E-mail ou senha incorretos.",
        code: "invalid_credentials",
      });
  });

  it("impede cadastro com e-mail já usado", async () => {
    const agent = request.agent(app);
    await agent
      .post("/api/auth/register")
      .send({ email: "pessoa@example.com", password: "senha-segura" })
      .expect(201);

    await agent
      .post("/api/auth/register")
      .send({ email: "pessoa@example.com", password: "outra-senha" })
      .expect(409);
  });
});
