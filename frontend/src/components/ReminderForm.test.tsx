import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReminderForm } from "./ReminderForm";

const tasks = [{ id: "task-1", title: "Comprar pão" }];

describe("ReminderForm", () => {
  it("mostra erro quando a tarefa não é selecionada", () => {
    render(
      <ReminderForm
        tasks={tasks}
        onCancel={() => undefined}
        onSubmit={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Criar lembrete" }));

    expect(screen.getByText("Selecione uma tarefa.")).toBeInTheDocument();
  });

  it("mostra erro quando a data e hora não é futura", () => {
    render(
      <ReminderForm
        tasks={tasks}
        onCancel={() => undefined}
        onSubmit={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByLabelText("Tarefa"), {
      target: { value: "task-1" },
    });
    fireEvent.change(screen.getByLabelText("Data e hora"), {
      target: { value: "2020-01-01T10:00" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Criar lembrete" }));

    expect(
      screen.getByText("Escolha uma data e hora futuras."),
    ).toBeInTheDocument();
  });

  it("envia uma tarefa e horário futuros", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <ReminderForm
        tasks={tasks}
        onCancel={() => undefined}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.change(screen.getByLabelText("Tarefa"), {
      target: { value: "task-1" },
    });
    fireEvent.change(screen.getByLabelText("Data e hora"), {
      target: { value: "2030-01-01T10:00" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Criar lembrete" }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        "task-1",
        new Date("2030-01-01T10:00").toISOString(),
      ),
    );
  });

  it("permite editar o horário de um lembrete existente", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <ReminderForm
        tasks={tasks}
        initialTaskId="task-1"
        initialScheduledAt="2030-01-01T10:00:00.000Z"
        submitLabel="Salvar alteração"
        onCancel={() => undefined}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.change(screen.getByLabelText("Data e hora"), {
      target: { value: "2030-01-02T10:00" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar alteração" }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        "task-1",
        new Date("2030-01-02T10:00").toISOString(),
      ),
    );
  });
});
