import { useRef, useState, type FormEvent } from "react";
import type { Task } from "../services/api";

interface ReminderFormProps {
  tasks: Task[];
  isSubmitting?: boolean;
  errorMessage?: string;
  initialTaskId?: string;
  initialScheduledAt?: string;
  submitLabel?: string;
  onSubmit: (taskId: string, scheduledAt: string) => Promise<void>;
  onCancel: () => void;
}

export function ReminderForm({
  tasks,
  isSubmitting = false,
  errorMessage,
  initialTaskId = "",
  initialScheduledAt = "",
  submitLabel = "Criar lembrete",
  onSubmit,
  onCancel,
}: ReminderFormProps) {
  const [taskId, setTaskId] = useState(initialTaskId);
  const [scheduledAt, setScheduledAt] = useState(
    initialScheduledAt ? initialScheduledAt.slice(0, 16) : "",
  );
  const [taskError, setTaskError] = useState("");
  const [scheduleError, setScheduleError] = useState("");
  const taskRef = useRef<HTMLSelectElement>(null);
  const scheduleRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextTaskError = taskId ? "" : "Selecione uma tarefa.";
    const parsedSchedule = new Date(scheduledAt);
    const nextScheduleError =
      !scheduledAt ||
      Number.isNaN(parsedSchedule.getTime()) ||
      parsedSchedule.getTime() <= Date.now()
        ? "Escolha uma data e hora futuras."
        : "";

    setTaskError(nextTaskError);
    setScheduleError(nextScheduleError);

    if (nextTaskError) {
      taskRef.current?.focus();
      return;
    }
    if (nextScheduleError) {
      scheduleRef.current?.focus();
      return;
    }

    await onSubmit(taskId, parsedSchedule.toISOString());
  }

  return (
    <form className="reminder-form" onSubmit={handleSubmit} noValidate>
      {errorMessage && (
        <p className="alert alert--error" role="alert">
          {errorMessage}
        </p>
      )}
      <div className="field">
        <label htmlFor="reminder-task">Tarefa</label>
        <select
          id="reminder-task"
          name="task_id"
          ref={taskRef}
          value={taskId}
          aria-invalid={Boolean(taskError)}
          aria-describedby={taskError ? "reminder-task-error" : undefined}
          disabled={isSubmitting || Boolean(initialTaskId)}
          onChange={(event) => setTaskId(event.target.value)}
        >
          <option value="">Selecione uma tarefa</option>
          {tasks.map((task) => (
            <option key={task.id} value={task.id}>
              {task.title}
            </option>
          ))}
        </select>
        {taskError && (
          <p id="reminder-task-error" className="field__error">
            {taskError}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="reminder-scheduled-at">Data e hora</label>
        <input
          id="reminder-scheduled-at"
          name="scheduled_at"
          ref={scheduleRef}
          type="datetime-local"
          autoComplete="off"
          value={scheduledAt}
          aria-invalid={Boolean(scheduleError)}
          aria-describedby={
            scheduleError ? "reminder-scheduled-at-error" : undefined
          }
          disabled={isSubmitting}
          onChange={(event) => setScheduledAt(event.target.value)}
        />
        {scheduleError && (
          <p id="reminder-scheduled-at-error" className="field__error">
            {scheduleError}
          </p>
        )}
      </div>

      <div className="reminder-form__actions">
        <button
          className="button button--secondary"
          type="button"
          disabled={isSubmitting}
          onClick={onCancel}
        >
          Cancelar
        </button>
        <button
          className="button button--primary"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Salvando…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
