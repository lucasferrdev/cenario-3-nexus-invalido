import { useCallback, useEffect, useState } from "react";
import { ReminderForm } from "../components/ReminderForm";
import { ReminderDeleteDialog } from "../components/ReminderDeleteDialog";
import { ReminderList } from "../components/ReminderList";
import {
  ApiError,
  createReminder,
  deleteReminder,
  getReminders,
  getTasks,
  type Reminder,
  type Task,
  updateReminder,
} from "../services/api";
import {
  requestNotificationPermission,
  watchReminders,
} from "../services/reminderNotifications";
import "./Reminders.css";

interface RemindersPageProps {
  onLogout?: () => void;
  onOpenTasks?: () => void;
}

export function RemindersPage({
  onLogout,
  onOpenTasks,
}: RemindersPageProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [reminderToDelete, setReminderToDelete] =
    useState<Reminder | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [formError, setFormError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(false);
    try {
      const [nextReminders, nextTasks] = await Promise.all([
        getReminders(),
        getTasks(),
      ]);
      setReminders(nextReminders);
      setTasks(nextTasks);
    } catch {
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
    void requestNotificationPermission();
  }, [loadData]);

  useEffect(() => {
    return watchReminders(reminders, (reminder) => {
      setFeedback(`Lembrete vencido: ${reminder.task_title}.`);
    });
  }, [reminders]);

  async function handleCreate(taskId: string, scheduledAt: string) {
    setIsSubmitting(true);
    setFormError("");
    try {
      await createReminder(taskId, scheduledAt);
      setIsCreating(false);
      setFeedback("Lembrete criado.");
      await loadData();
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? error.message
          : "Não foi possível criar o lembrete. Tente novamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleUpdate(_taskId: string, scheduledAt: string) {
    if (!editingReminder) {
      return;
    }

    setIsSubmitting(true);
    setFormError("");
    try {
      await updateReminder(editingReminder.id, scheduledAt);
      setEditingReminder(null);
      setFeedback("Lembrete atualizado.");
      await loadData();
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? error.message
          : "Não foi possível atualizar o lembrete. Tente novamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!reminderToDelete) {
      return;
    }

    setIsSubmitting(true);
    setDeleteError("");
    try {
      await deleteReminder(reminderToDelete.id);
      setReminderToDelete(null);
      setFeedback("Lembrete removido.");
      await loadData();
    } catch (error) {
      setDeleteError(
        error instanceof ApiError
          ? error.message
          : "Não foi possível remover o lembrete. Tente novamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const listStatus = isLoading
    ? "loading"
    : loadError
      ? "error"
      : reminders.length === 0
        ? "empty"
        : "ready";

  return (
    <main className="reminders-page">
      <header className="reminders-page__header">
        <div>
          <p className="eyebrow">Área pessoal</p>
          <h1>Lembretes</h1>
        </div>
        <button
          className="button button--primary"
          type="button"
          onClick={() => setIsCreating(true)}
        >
          Criar lembrete
        </button>
        {onOpenTasks && (
          <button
            className="button button--secondary"
            type="button"
            onClick={onOpenTasks}
          >
            Ver tarefas
          </button>
        )}
        {onLogout && (
          <button
            className="button button--secondary"
            type="button"
            onClick={onLogout}
          >
            Sair
          </button>
        )}
      </header>

      {isCreating || editingReminder ? (
        <section className="card" aria-label="Criar lembrete">
          <h2>{editingReminder ? "Editar lembrete" : "Novo lembrete"}</h2>
          <ReminderForm
            key={editingReminder?.id ?? "new"}
            tasks={tasks}
            isSubmitting={isSubmitting}
            errorMessage={formError}
            initialTaskId={editingReminder?.task_id}
            initialScheduledAt={editingReminder?.scheduled_at}
            submitLabel={editingReminder ? "Salvar alteração" : "Criar lembrete"}
            onCancel={() => {
              setIsCreating(false);
              setEditingReminder(null);
              setFormError("");
            }}
            onSubmit={editingReminder ? handleUpdate : handleCreate}
          />
        </section>
      ) : (
        <ReminderList
          status={listStatus}
          reminders={reminders}
          feedback={feedback}
          onCreate={() => setIsCreating(true)}
          onRetry={() => void loadData()}
          onEdit={(reminder) => {
            setIsCreating(false);
            setEditingReminder(reminder);
            setFormError("");
          }}
          onDelete={(reminder) => {
            setReminderToDelete(reminder);
            setDeleteError("");
          }}
        />
      )}

      {reminderToDelete && (
        <ReminderDeleteDialog
          reminder={reminderToDelete}
          isDeleting={isSubmitting}
          errorMessage={deleteError}
          onCancel={() => setReminderToDelete(null)}
          onConfirm={handleDelete}
        />
      )}
    </main>
  );
}
