import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthPage } from "./AuthPage";

const apiMocks = vi.hoisted(() => ({
  login: vi.fn(),
  register: vi.fn(),
}));

vi.mock("../services/api", () => ({
  ApiError: class ApiError extends Error {
    constructor(
      message: string,
      public readonly status: number,
      public readonly code?: string,
    ) {
      super(message);
    }
  },
  ...apiMocks,
}));

beforeEach(() => {
  vi.clearAllMocks();
  apiMocks.login.mockResolvedValue({ user: { id: "1", email: "a@b.com" } });
  apiMocks.register.mockResolvedValue({
    user: { id: "1", email: "a@b.com" },
  });
});

describe("AuthPage", () => {
  it("entra com e-mail e senha", async () => {
    const onAuthenticated = vi.fn();
    render(<AuthPage onAuthenticated={onAuthenticated} />);

    fireEvent.change(screen.getByLabelText("E-mail"), {
      target: { value: "pessoa@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Senha"), {
      target: { value: "senha-segura" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));

    await waitFor(() =>
      expect(apiMocks.login).toHaveBeenCalledWith(
        "pessoa@example.com",
        "senha-segura",
      ),
    );
    expect(onAuthenticated).toHaveBeenCalledOnce();
  });

  it("permite trocar para o cadastro", async () => {
    const onAuthenticated = vi.fn();
    render(<AuthPage onAuthenticated={onAuthenticated} />);

    fireEvent.click(screen.getByRole("button", { name: "Criar conta" }));
    fireEvent.change(screen.getByLabelText("E-mail"), {
      target: { value: "pessoa@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Senha"), {
      target: { value: "senha-segura" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Criar conta" }));

    await waitFor(() =>
      expect(apiMocks.register).toHaveBeenCalledWith(
        "pessoa@example.com",
        "senha-segura",
      ),
    );
    expect(onAuthenticated).toHaveBeenCalledOnce();
  });
});
