import { useEffect, useRef } from "react";
import type { Reminder } from "../services/api";

interface ReminderDeleteDialogProps {
  reminder: Reminder;
  isDeleting: boolean;
  errorMessage?: string;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}

export function ReminderDeleteDialog({
  reminder,
  isDeleting,
  errorMessage,
  onCancel,
  onConfirm,
}: ReminderDeleteDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
    return () => dialogRef.current?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-reminder-title"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      <h2 id="delete-reminder-title">Remover lembrete?</h2>
      <p>
        O lembrete da tarefa “{reminder.task_title}” será removido. Essa ação
        não pode ser desfeita.
      </p>
      {errorMessage && (
        <p className="alert alert--error" role="alert">
          {errorMessage}
        </p>
      )}
      <div className="reminder-form__actions">
        <button
          className="button button--secondary"
          type="button"
          autoFocus
          disabled={isDeleting}
          onClick={onCancel}
        >
          Cancelar
        </button>
        <button
          className="button button--danger"
          type="button"
          disabled={isDeleting}
          onClick={() => void onConfirm()}
        >
          {isDeleting ? "Removendo…" : "Remover"}
        </button>
      </div>
    </dialog>
  );
}
