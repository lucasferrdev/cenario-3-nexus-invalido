import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReminderList } from "./ReminderList";

const props = {
  reminders: [],
  onCreate: vi.fn(),
  onRetry: vi.fn(),
  onEdit: vi.fn(),
  onDelete: vi.fn(),
};

describe("ReminderList", () => {
  it("exibe carregamento", () => {
    render(<ReminderList {...props} status="loading" />);
    expect(
      screen.getByLabelText("Carregando lembretes"),
    ).toBeInTheDocument();
  });

  it("exibe estado vazio", () => {
    render(<ReminderList {...props} status="empty" />);
    expect(
      screen.getByText("Você ainda não tem lembretes."),
    ).toBeInTheDocument();
  });

  it("permite tentar carregar novamente após erro", () => {
    const onRetry = vi.fn();
    render(
      <ReminderList {...props} status="error" onRetry={onRetry} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("exibe lembrete e feedback de sucesso", () => {
    render(
      <ReminderList
        {...props}
        status="ready"
        feedback="Lembrete criado."
        reminders={[
          {
            id: "reminder-1",
            task_id: "task-1",
            task_title: "Comprar pão",
            scheduled_at: "2030-01-01T10:00:00.000Z",
            status: "pending",
          },
        ]}
      />,
    );

    expect(screen.getByText("Comprar pão")).toBeInTheDocument();
    expect(screen.getByText("Lembrete criado.")).toBeInTheDocument();
  });
});
