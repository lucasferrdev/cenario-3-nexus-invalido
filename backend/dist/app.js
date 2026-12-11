import express from "express";
import cors from "cors";
import { sessionMiddleware } from "./middleware/auth.js";
import { authRouter } from "./routes/auth.js";
import { reminderRouter } from "./routes/reminders.js";
import { taskRouter } from "./routes/tasks.js";
export const app = express();
const frontendOrigin = process.env.FRONTEND_ORIGIN;
if (!frontendOrigin) {
    throw new Error("FRONTEND_ORIGIN is required");
}
app.use(express.json());
app.use(sessionMiddleware());
app.use(cors({
    origin: frontendOrigin,
    credentials: true,
}));
app.use("/api/auth", authRouter);
app.use("/api/reminders", reminderRouter);
app.use("/api/tasks", taskRouter);
if (process.env.NODE_ENV === "test") {
    app.post("/api/test/session", (request, response) => {
        if (typeof request.body.user_id !== "string") {
            response.status(400).json({ error: "user_id é obrigatório." });
            return;
        }
        request.session.userId = request.body.user_id;
        response.status(204).send();
    });
}
app.get("/api/health", (_request, response) => {
    response.status(200).json({ status: "ok" });
});
