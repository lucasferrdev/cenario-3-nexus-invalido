import { useCallback, useEffect, useState, type FormEvent } from "react";
import { TaskDeleteDialog } from "../components/TaskDeleteDialog";
import {
  ApiError,
  createTask,
  deleteTask,
  getTasks,
  updateTask,
  type Task,
} from "../services/api";
import "./TasksPage.css";

interface TasksPageProps {
  onOpenReminders: () => void;
  onLogout: () => void;
}

export function TasksPage({
  onOpenReminders,
  onLogout,
}: TasksPageProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [priority, setPriority] = useState<
    "high" | "medium" | "low"
  >("medium");
  const [priorityFilter, setPriorityFilter] = useState<
    "all" | "high" | "medium" | "low"
  >("all");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const loadTasks = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      setTasks(
        await getTasks(priorityFilter === "all" ? undefined : priorityFilter),
      );
    } catch (caughtError) {
      setError(
        caughtError instanceof ApiError
          ? caughtError.message
          : "Não foi possível carregar as tarefas. Tente novamente.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [priorityFilter]);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedTitle = title.trim();

    if (!normalizedTitle || normalizedTitle.length > 120) {
      setError("Informe um título entre 1 e 120 caracteres.");
      return;
    }
    const parsedDueAt = new Date(dueAt);
    if (!dueAt || Number.isNaN(parsedDueAt.getTime())) {
      setError("Selecione a data e hora de conclusão.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      if (editingTask) {
        await updateTask(
          editingTask.id,
          normalizedTitle,
          description.trim(),
          editingTask.completed,
          parsedDueAt.toISOString(),
          priority,
        );
        setFeedback("Tarefa atualizada.");
      } else {
        await createTask(
          normalizedTitle,
          description.trim(),
          parsedDueAt.toISOString(),
          priority,
        );
        setFeedback("Tarefa criada.");
      }
      setTitle("");
      setDescription("");
      setDueAt("");
      setPriority("medium");
      setEditingTask(null);
      await loadTasks();
    } catch (caughtError) {
      setError(
        caughtError instanceof ApiError
          ? caughtError.message
          : "Não foi possível salvar a tarefa. Tente novamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!taskToDelete) {
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      await deleteTask(taskToDelete.id);
      setTaskToDelete(null);
      setFeedback("Tarefa excluída.");
      await loadTasks();
    } catch (caughtError) {
      setError(
        caughtError instanceof ApiError
          ? caughtError.message
          : "Não foi possível excluir a tarefa. Tente novamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function startEditing(task: Task) {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setDueAt(task.due_at ? task.due_at.slice(0, 16) : "");
    setPriority(task.priority);
    setError("");
  }

  return (
    <main className="tasks-page">
      <header className="tasks-page__header">
        <div>
          <p className="eyebrow">Área pessoal</p>
          <h1>Minhas tarefas</h1>
        </div>
        <div className="tasks-page__header-actions">
          <button
            className="button button--secondary"
            type="button"
            onClick={onOpenReminders}
          >
            Ver lembretes
          </button>
          <button
            className="button button--secondary"
            type="button"
            onClick={onLogout}
          >
            Sair
          </button>
        </div>
      </header>

      <section className="card tasks-form-card" aria-labelledby="task-form-title">
        <h2 id="task-form-title">
          {editingTask ? "Editar tarefa" : "Criar tarefa"}
        </h2>
        <form className="tasks-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <p className="alert alert--error" role="alert">
              {error}
            </p>
          )}
          <div className="field">
            <label htmlFor="task-title">Título da tarefa</label>
            <input
              id="task-title"
              name="title"
              type="text"
              autoComplete="off"
              value={title}
              disabled={isSubmitting}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="task-priority">Prioridade</label>
            <select
              id="task-priority"
              name="priority"
              value={priority}
              disabled={isSubmitting}
              onChange={(event) =>
                setPriority(
                  event.target.value as "high" | "medium" | "low",
                )
              }
            >
              <option value="high">Alta</option>
              <option value="medium">Média</option>
              <option value="low">Baixa</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="task-due-at">Data e hora de conclusão</label>
            <input
              id="task-due-at"
              name="due_at"
              type="datetime-local"
              value={dueAt}
              disabled={isSubmitting}
              onChange={(event) => setDueAt(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="task-description">Descrição (opcional)</label>
            <textarea
              id="task-description"
              name="description"
              rows={4}
              maxLength={1000}
              value={description}
              disabled={isSubmitting}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>
          <div className="tasks-form__actions">
            {editingTask && (
              <button
                className="button button--secondary"
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setEditingTask(null);
                  setTitle("");
                  setDescription("");
                  setDueAt("");
                  setPriority("medium");
                  setError("");
                }}
              >
                Cancelar edição
              </button>
            )}
            <button
              className="button button--primary"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Salvando…"
                : editingTask
                  ? "Salvar tarefa"
                  : "Criar tarefa"}
            </button>
          </div>
        </form>
      </section>

      {feedback && (
        <p className="alert alert--success" role="status">
          {feedback}
        </p>
      )}

      {isLoading ? (
        <section aria-label="Carregando tarefas">
          <div className="skeleton" />
          <div className="skeleton" />
        </section>
      ) : tasks.length === 0 ? (
        <section className="card tasks-empty">
          <h2>Você ainda não tem tarefas.</h2>
          <p>Crie sua primeira tarefa usando o formulário acima.</p>
        </section>
      ) : (
        <section aria-label="Lista de tarefas">
          <div className="task-filter">
            <label htmlFor="task-priority-filter">Filtrar por prioridade</label>
            <select
              id="task-priority-filter"
              value={priorityFilter}
              onChange={(event) =>
                setPriorityFilter(
                  event.target.value as
                    | "all"
                    | "high"
                    | "medium"
                    | "low",
                )
              }
            >
              <option value="all">Todas</option>
              <option value="high">Alta</option>
              <option value="medium">Média</option>
              <option value="low">Baixa</option>
            </select>
          </div>
          <div className="tasks-list">
            {tasks.map((task) => (
              <article className="card task-item" key={task.id}>
                <div className="task-item__content">
                  <div className="task-title-row">
                    <label className="task-completion-control">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        disabled={isSubmitting || !task.due_at}
                        aria-label={`Marcar ${task.title} como ${
                          task.completed ? "não concluída" : "concluída"
                        }`}
                        onChange={async (event) => {
                          const isCompleted = event.currentTarget.checked;
                          setIsSubmitting(true);
                          setError("");
                          try {
                            if (!task.due_at) {
                              return;
                            }
                            await updateTask(
                              task.id,
                              task.title,
                              task.description,
                              isCompleted,
                              task.due_at,
                              task.priority,
                            );
                            setFeedback(
                              isCompleted
                                ? "Tarefa concluída."
                                : "Tarefa reaberta.",
                            );
                            await loadTasks();
                          } catch (caughtError) {
                            setError(
                              caughtError instanceof ApiError
                                ? caughtError.message
                                : "Não foi possível atualizar a tarefa.",
                            );
                          } finally {
                            setIsSubmitting(false);
                          }
                        }}
                      />
                      <span className="task-completion-control__visual" />
                    </label>
                    <h3
                      className={
                        task.completed ? "task-item--completed" : ""
                      }
                    >
                      {task.title}
                    </h3>
                  </div>
                  {task.description && <p>{task.description}</p>}
                  <span
                    className={`task-priority task-priority--${task.priority}`}
                  >
                    {task.priority === "high"
                      ? "Alta"
                      : task.priority === "medium"
                        ? "Média"
                        : "Baixa"}
                  </span>
                  {task.due_at ? (
                    <time dateTime={task.due_at}>
                      Concluir até{" "}
                      {new Intl.DateTimeFormat("pt-BR", {
                        dateStyle: "short",
                        timeStyle: "short",
                      }).format(new Date(task.due_at))}
                    </time>
                  ) : (
                    <p className="task-due-missing">
                      Prazo não informado. Edite a tarefa para definir.
                    </p>
                  )}
                </div>
                <div className="task-item__actions">
                  <button
                    className="button button--secondary"
                    type="button"
                    onClick={() => startEditing(task)}
                  >
                    Editar
                  </button>
                  <button
                    className="button button--danger"
                    type="button"
                    onClick={() => setTaskToDelete(task)}
                  >
                    Excluir
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {taskToDelete && (
        <TaskDeleteDialog
          task={taskToDelete}
          isDeleting={isSubmitting}
          errorMessage={error}
          onCancel={() => setTaskToDelete(null)}
          onConfirm={handleDelete}
        />
      )}
    </main>
  );
}
