import { useEffect, useRef } from "react";
import type { Task } from "../services/api";

interface TaskDeleteDialogProps {
  task: Task;
  isDeleting: boolean;
  errorMessage?: string;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}

export function TaskDeleteDialog({
  task,
  isDeleting,
  errorMessage,
  onCancel,
  onConfirm,
}: TaskDeleteDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
    return () => dialogRef.current?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-task-title"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      <h2 id="delete-task-title">Excluir tarefa?</h2>
      <p>A tarefa “{task.title}” e seus lembretes serão excluídos.</p>
      {errorMessage && (
        <p className="alert alert--error" role="alert">
          {errorMessage}
        </p>
      )}
      <div className="tasks-form__actions">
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
          {isDeleting ? "Excluindo…" : "Excluir"}
        </button>
      </div>
    </dialog>
  );
}
