import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TasksPage } from "./TasksPage";

const apiMocks = vi.hoisted(() => ({
  getTasks: vi.fn(),
  createTask: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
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
  apiMocks.getTasks
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([
      {
        id: "task-1",
        title: "Comprar pão",
        description: "Ir ao mercado",
        completed: false,
        due_at: "2030-01-02T10:00:00.000Z",
        priority: "medium",
        created_at: "2030-01-01T10:00:00.000Z",
      },
    ])
    .mockResolvedValueOnce([
      {
        id: "task-1",
        title: "Comprar pão e leite",
        description: "Ir ao mercado pela manhã",
        completed: true,
        due_at: "2030-01-03T10:00:00.000Z",
        priority: "low",
        created_at: "2030-01-01T10:00:00.000Z",
      },
    ])
    .mockResolvedValueOnce([]);
  apiMocks.createTask.mockResolvedValue({
    id: "task-1",
    title: "Comprar pão",
    description: "Ir ao mercado",
    completed: false,
    due_at: "2030-01-02T10:00:00.000Z",
    priority: "medium",
    created_at: "2030-01-01T10:00:00.000Z",
  });
  apiMocks.updateTask.mockResolvedValue({
    id: "task-1",
    title: "Comprar pão e leite",
    description: "Ir ao mercado pela manhã",
    completed: true,
    due_at: "2030-01-03T10:00:00.000Z",
    priority: "low",
    created_at: "2030-01-01T10:00:00.000Z",
  });
  apiMocks.deleteTask.mockResolvedValue(undefined);
});

describe("TasksPage", () => {
  it("cria, edita e exclui uma tarefa pela interface", async () => {
    render(
      <TasksPage onOpenReminders={() => undefined} onLogout={() => undefined} />,
    );

    await screen.findByText("Você ainda não tem tarefas.");
    fireEvent.change(screen.getByLabelText("Título da tarefa"), {
      target: { value: "Comprar pão" },
    });
    fireEvent.change(screen.getByLabelText("Descrição (opcional)"), {
      target: { value: "Ir ao mercado" },
    });
    fireEvent.change(screen.getByLabelText("Data e hora de conclusão"), {
      target: { value: "2030-01-02T10:00" },
    });
    fireEvent.change(screen.getByLabelText("Prioridade"), {
      target: { value: "high" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Criar tarefa" }));

    await screen.findByText("Tarefa criada.");
    expect(apiMocks.createTask).toHaveBeenCalledWith(
      "Comprar pão",
      "Ir ao mercado",
      new Date("2030-01-02T10:00").toISOString(),
      "high",
    );

    fireEvent.click(screen.getByRole("button", { name: "Editar" }));
    fireEvent.change(screen.getByLabelText("Título da tarefa"), {
      target: { value: "Comprar pão e leite" },
    });
    fireEvent.change(screen.getByLabelText("Descrição (opcional)"), {
      target: { value: "Ir ao mercado pela manhã" },
    });
    fireEvent.change(screen.getByLabelText("Data e hora de conclusão"), {
      target: { value: "2030-01-03T10:00" },
    });
    fireEvent.change(screen.getByLabelText("Prioridade"), {
      target: { value: "low" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar tarefa" }));

    await screen.findByText("Tarefa atualizada.");
    expect(apiMocks.updateTask).toHaveBeenCalledWith(
      "task-1",
      "Comprar pão e leite",
      "Ir ao mercado pela manhã",
      false,
      new Date("2030-01-03T10:00").toISOString(),
      "low",
    );

    fireEvent.click(screen.getByRole("button", { name: "Excluir" }));
    const dialog = screen.getByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Excluir" }));

    await waitFor(() =>
      expect(screen.getByText("Tarefa excluída.")).toBeInTheDocument(),
    );
    expect(apiMocks.deleteTask).toHaveBeenCalledWith("task-1");
  });

  it("marca uma tarefa criada como concluída com o check redondo", async () => {
    apiMocks.getTasks
      .mockReset()
      .mockResolvedValueOnce([
        {
          id: "task-1",
          title: "Comprar pão",
          description: "Ir ao mercado",
          completed: false,
          due_at: "2030-01-02T10:00:00.000Z",
          priority: "medium",
          created_at: "2030-01-01T10:00:00.000Z",
        },
      ])
      .mockResolvedValueOnce([
        {
          id: "task-1",
          title: "Comprar pão",
          description: "Ir ao mercado",
          completed: true,
          due_at: "2030-01-02T10:00:00.000Z",
          priority: "medium",
          created_at: "2030-01-01T10:00:00.000Z",
        },
      ]);
    apiMocks.updateTask.mockResolvedValue({
      id: "task-1",
      title: "Comprar pão",
      description: "Ir ao mercado",
      completed: true,
      due_at: "2030-01-02T10:00:00.000Z",
      priority: "medium",
      created_at: "2030-01-01T10:00:00.000Z",
    });

    render(
      <TasksPage onOpenReminders={() => undefined} onLogout={() => undefined} />,
    );

    const checkbox = await screen.findByRole("checkbox", {
      name: "Marcar Comprar pão como concluída",
    });
    expect(screen.getByText(/Concluir até/)).toBeInTheDocument();
    fireEvent.click(checkbox);

    await waitFor(() =>
      expect(apiMocks.updateTask).toHaveBeenCalledWith(
        "task-1",
        "Comprar pão",
        "Ir ao mercado",
        true,
        "2030-01-02T10:00:00.000Z",
        "medium",
      ),
    );
    expect(screen.getByText("Tarefa concluída.")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Comprar pão" }),
    ).toHaveClass("task-item--completed");
  });

  it("filtra tarefas por prioridade", async () => {
    apiMocks.getTasks
      .mockReset()
      .mockResolvedValueOnce([
        {
          id: "task-1",
          title: "Alta",
          description: "",
          completed: false,
          due_at: "2030-01-02T10:00:00.000Z",
          priority: "high",
          created_at: "2030-01-01T10:00:00.000Z",
        },
        {
          id: "task-2",
          title: "Baixa",
          description: "",
          completed: false,
          due_at: "2030-01-02T10:00:00.000Z",
          priority: "low",
          created_at: "2030-01-01T10:00:00.000Z",
        },
      ])
      .mockResolvedValueOnce([
        {
          id: "task-1",
          title: "Alta",
          description: "",
          completed: false,
          due_at: "2030-01-02T10:00:00.000Z",
          priority: "high",
          created_at: "2030-01-01T10:00:00.000Z",
        },
      ]);

    render(
      <TasksPage onOpenReminders={() => undefined} onLogout={() => undefined} />,
    );

    await screen.findByText("Alta");
    fireEvent.change(screen.getByLabelText("Filtrar por prioridade"), {
      target: { value: "high" },
    });

    await waitFor(() =>
      expect(apiMocks.getTasks).toHaveBeenCalledWith("high"),
    );
    expect(
      screen.getByRole("heading", { name: "Alta" }),
    ).toBeInTheDocument();
  });
});
