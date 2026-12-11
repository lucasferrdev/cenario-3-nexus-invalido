import session from "express-session";
export function sessionMiddleware() {
    const secret = process.env.SESSION_SECRET;
    if (!secret) {
        throw new Error("SESSION_SECRET is required");
    }
    return session({
        secret,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
        },
    });
}
export function requireAuthenticatedUser(request, response, next) {
    if (!request.session.userId) {
        response.status(401).json({ error: "Autenticação necessária." });
        return;
    }
    next();
}
