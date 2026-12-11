import type { Reminder } from "../services/api";
import { ReminderItem } from "./ReminderItem";

type ReminderListStatus = "loading" | "error" | "empty" | "ready";

interface ReminderListProps {
  status: ReminderListStatus;
  reminders: Reminder[];
  feedback?: string;
  onCreate: () => void;
  onRetry: () => void;
  onEdit: (reminder: Reminder) => void;
  onDelete: (reminder: Reminder) => void;
}

export function ReminderList({
  status,
  reminders,
  feedback,
  onCreate,
  onRetry,
  onEdit,
  onDelete,
}: ReminderListProps) {
  if (status === "loading") {
    return (
      <section aria-label="Carregando lembretes">
        <div className="skeleton" />
        <div className="skeleton" />
      </section>
    );
  }

  if (status === "error") {
    return (
      <section className="alert alert--error" role="alert">
        <p>Não foi possível carregar os lembretes.</p>
        <button className="button button--secondary" onClick={onRetry}>
          Tentar novamente
        </button>
      </section>
    );
  }

  if (status === "empty") {
    return (
      <section className="card reminders-empty">
        {feedback && (
          <p className="alert alert--success" role="status">
            {feedback}
          </p>
        )}
        <h2>Você ainda não tem lembretes.</h2>
        <p>Crie um lembrete para acompanhar uma tarefa pessoal.</p>
        <button
          className="button button--primary"
          type="button"
          onClick={onCreate}
        >
          Criar primeiro lembrete
        </button>
      </section>
    );
  }

  return (
    <section aria-label="Lista de lembretes">
      {feedback && (
        <p className="alert alert--success" role="status">
          {feedback}
        </p>
      )}
      <div className="reminder-list">
        {reminders.map((reminder) => (
          <ReminderItem
            key={reminder.id}
            reminder={reminder}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </section>
  );
}
