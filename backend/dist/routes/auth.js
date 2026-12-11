import { Router } from "express";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { database } from "../db/database.js";
export const authRouter = Router();
function normalizeEmail(value) {
    return typeof value === "string" ? value.trim().toLowerCase() : "";
}
function isValidPassword(value) {
    return typeof value === "string" && value.length >= 8;
}
authRouter.post("/register", async (request, response) => {
    const email = normalizeEmail(request.body.email);
    const password = request.body.password;
    if (!email || !email.includes("@")) {
        response.status(400).json({
            error: "Informe um e-mail válido.",
            code: "invalid_email",
        });
        return;
    }
    if (!isValidPassword(password)) {
        response.status(400).json({
            error: "A senha precisa ter pelo menos 8 caracteres.",
            code: "invalid_password",
        });
        return;
    }
    const existingUser = database
        .prepare("SELECT id FROM users WHERE email = ?")
        .get(email);
    if (existingUser) {
        response.status(409).json({
            error: "Este e-mail já está cadastrado.",
            code: "email_already_used",
        });
        return;
    }
    const userId = randomUUID();
    const passwordHash = await bcrypt.hash(password, 12);
    database
        .prepare("INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)")
        .run(userId, email, passwordHash);
    request.session.userId = userId;
    response.status(201).json({ user: { id: userId, email } });
});
authRouter.post("/login", async (request, response) => {
    const email = normalizeEmail(request.body.email);
    const password = request.body.password;
    if (!email || !isValidPassword(password)) {
        response.status(401).json({
            error: "E-mail ou senha incorretos.",
            code: "invalid_credentials",
        });
        return;
    }
    const user = database
        .prepare("SELECT id, password_hash FROM users WHERE email = ?")
        .get(email);
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        response.status(401).json({
            error: "E-mail ou senha incorretos.",
            code: "invalid_credentials",
        });
        return;
    }
    request.session.userId = user.id;
    response.status(200).json({ user: { id: user.id, email } });
});
authRouter.get("/session", (request, response) => {
    if (!request.session.userId) {
        response.status(401).json({
            error: "Autenticação necessária.",
            code: "unauthenticated",
        });
        return;
    }
    const user = database
        .prepare("SELECT id, email FROM users WHERE id = ?")
        .get(request.session.userId);
    if (!user) {
        request.session.destroy(() => undefined);
        response.status(401).json({
            error: "Autenticação necessária.",
            code: "unauthenticated",
        });
        return;
    }
    response.status(200).json({ user });
});
authRouter.post("/logout", (request, response) => {
    request.session.destroy(() => {
        response.clearCookie("connect.sid");
        response.status(204).send();
    });
});
