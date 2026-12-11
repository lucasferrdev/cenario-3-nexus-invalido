import { useState, type FormEvent } from "react";
import { ApiError, login, register } from "../services/api";
import "./AuthPage.css";

interface AuthPageProps {
  onAuthenticated: () => void;
}

export function AuthPage({ onAuthenticated }: AuthPageProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!email.includes("@")) {
      setError("Informe um e-mail válido.");
      return;
    }
    if (password.length < 8) {
      setError("A senha precisa ter pelo menos 8 caracteres.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === "register") {
        await register(email, password);
      } else {
        await login(email, password);
      }
      onAuthenticated();
    } catch (caughtError) {
      setError(
        caughtError instanceof ApiError
          ? caughtError.message
          : "Não foi possível acessar sua conta. Tente novamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function changeMode(nextMode: "login" | "register") {
    setMode(nextMode);
    setError("");
  }

  const isRegister = mode === "register";

  return (
    <main className="auth-page">
      <section className="auth-card card" aria-labelledby="auth-title">
        <p className="eyebrow">Lista de tarefas pessoais</p>
        <h1 id="auth-title">
          {isRegister ? "Criar sua conta" : "Entrar na sua conta"}
        </h1>
        <p className="auth-card__description">
          {isRegister
            ? "Cadastre-se para organizar suas tarefas e lembretes."
            : "Acesse sua conta para ver seus lembretes."}
        </p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <p className="alert alert--error" role="alert">
              {error}
            </p>
          )}

          <div className="field">
            <label htmlFor="auth-email">E-mail</label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              disabled={isSubmitting}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="auth-password">Senha</label>
            <input
              id="auth-password"
              name="password"
              type="password"
              autoComplete={isRegister ? "new-password" : "current-password"}
              value={password}
              disabled={isSubmitting}
              onChange={(event) => setPassword(event.target.value)}
            />
            <p className="field__hint">Use pelo menos 8 caracteres.</p>
          </div>

          <button
            className="button button--primary auth-form__submit"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Acessando…"
              : isRegister
                ? "Criar conta"
                : "Entrar"}
          </button>
        </form>

        <p className="auth-card__switch">
          {isRegister ? "Já tem uma conta?" : "Ainda não tem conta?"}{" "}
          <button
            className="button-link"
            type="button"
            onClick={() => changeMode(isRegister ? "login" : "register")}
          >
            {isRegister ? "Entrar" : "Criar conta"}
          </button>
        </p>
      </section>
    </main>
  );
}
