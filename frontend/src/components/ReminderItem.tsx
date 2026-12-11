import type { Reminder } from "../services/api";

interface ReminderItemProps {
  reminder: Reminder;
  onEdit: (reminder: Reminder) => void;
  onDelete: (reminder: Reminder) => void;
}

export function ReminderItem({
  reminder,
  onEdit,
  onDelete,
}: ReminderItemProps) {
  const formattedSchedule = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(reminder.scheduled_at));

  return (
    <article className="reminder-item card">
      <div>
        <h3>{reminder.task_title}</h3>
        <p>{formattedSchedule}</p>
      </div>
      <div className="reminder-item__actions">
        <button
          className="button button--secondary"
          type="button"
          onClick={() => onEdit(reminder)}
        >
          Editar
        </button>
        <button
          className="button button--danger"
          type="button"
          onClick={() => onDelete(reminder)}
        >
          Remover
        </button>
      </div>
    </article>
  );
}
