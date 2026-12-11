import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReminderDeleteDialog } from "./ReminderDeleteDialog";

const reminder = {
  id: "reminder-1",
  task_id: "task-1",
  task_title: "Comprar pão",
  scheduled_at: "2030-01-01T10:00:00.000Z",
  status: "pending" as const,
};

describe("ReminderDeleteDialog", () => {
  it("mantém o lembrete quando a remoção é cancelada", () => {
    const onCancel = vi.fn();
    render(
      <ReminderDeleteDialog
        reminder={reminder}
        isDeleting={false}
        onCancel={onCancel}
        onConfirm={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it("confirma a remoção", async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    render(
      <ReminderDeleteDialog
        reminder={reminder}
        isDeleting={false}
        onCancel={() => undefined}
        onConfirm={onConfirm}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Remover" }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalledOnce());
  });
});
