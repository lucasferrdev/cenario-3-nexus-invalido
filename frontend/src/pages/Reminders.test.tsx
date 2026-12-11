import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RemindersPage } from "./Reminders";

const apiMocks = vi.hoisted(() => ({
  getReminders: vi.fn(),
  getTasks: vi.fn(),
  createReminder: vi.fn(),
  updateReminder: vi.fn(),
  deleteReminder: vi.fn(),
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

const reminder = {
  id: "reminder-1",
  task_id: "task-1",
  task_title: "Comprar pão",
  scheduled_at: "2030-01-01T10:00:00.000Z",
  status: "pending" as const,
};

const updatedReminder = {
  ...reminder,
  scheduled_at: "2030-01-02T10:00:00.000Z",
};

beforeEach(() => {
  vi.clearAllMocks();
  apiMocks.getTasks.mockResolvedValue([
    { id: "task-1", title: "Comprar pão" },
  ]);
  apiMocks.getReminders
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([reminder])
    .mockResolvedValueOnce([updatedReminder])
    .mockResolvedValueOnce([]);
  apiMocks.createReminder.mockResolvedValue(reminder);
  apiMocks.updateReminder.mockResolvedValue(updatedReminder);
  apiMocks.deleteReminder.mockResolvedValue(undefined);
});

describe("fluxo integrado de lembrete", () => {
  it("cria, edita e remove um lembrete pela interface", async () => {
    render(<RemindersPage />);

    await screen.findByText("Você ainda não tem lembretes.");
    fireEvent.click(
      screen.getByRole("button", { name: "Criar lembrete" }),
    );
    fireEvent.change(screen.getByLabelText("Tarefa"), {
      target: { value: "task-1" },
    });
    fireEvent.change(screen.getByLabelText("Data e hora"), {
      target: { value: "2030-01-01T10:00" },
    });
    fireEvent.click(
      screen.getAllByRole("button", { name: "Criar lembrete" }).at(-1)!,
    );

    await screen.findByText("Lembrete criado.");
    expect(apiMocks.createReminder).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole("button", { name: "Editar" }));
    fireEvent.change(screen.getByLabelText("Data e hora"), {
      target: { value: "2030-01-02T10:00" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Salvar alteração" }),
    );

    await screen.findByText("Lembrete atualizado.");
    expect(apiMocks.updateReminder).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole("button", { name: "Remover" }));
    const dialog = screen.getByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Remover" }));

    await waitFor(() =>
      expect(screen.getByText("Lembrete removido.")).toBeInTheDocument(),
    );
    expect(apiMocks.deleteReminder).toHaveBeenCalledOnce();
  });
});
