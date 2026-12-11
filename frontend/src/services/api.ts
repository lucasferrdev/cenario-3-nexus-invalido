const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export interface Reminder {
  id: string;
  task_id: string;
  task_title: string;
  scheduled_at: string;
  status: "pending" | "sent";
}

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  due_at: string | null;
  priority: "high" | "medium" | "low";
  created_at: string;
}

export interface AuthUser {
  id: string;
  email: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    let message = "Não foi possível concluir a operação. Tente novamente.";
    let code: string | undefined;

    try {
      const body = (await response.json()) as {
        error?: string;
        code?: string;
      };
      message = body.error ?? message;
      code = body.code;
    } catch {
      // Use a mensagem padrão quando o servidor não devolve JSON.
    }

    throw new ApiError(message, response.status, code);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function getReminders() {
  return request<Reminder[]>("/api/reminders");
}

export function createReminder(taskId: string, scheduledAt: string) {
  return request<Reminder>("/api/reminders", {
    method: "POST",
    body: JSON.stringify({ task_id: taskId, scheduled_at: scheduledAt }),
  });
}

export function updateReminder(id: string, scheduledAt: string) {
  return request<Reminder>(`/api/reminders/${id}`, {
    method: "PUT",
    body: JSON.stringify({ scheduled_at: scheduledAt }),
  });
}

export function deleteReminder(id: string) {
  return request<void>(`/api/reminders/${id}`, {
    method: "DELETE",
  });
}

export function getTasks(priority?: "high" | "medium" | "low") {
  const query = priority ? `?priority=${priority}` : "";
  return request<Task[]>(`/api/tasks${query}`).then((tasks) =>
    tasks.map((task) => ({
      ...task,
      completed: Boolean(task.completed),
    })),
  );
}

export function createTask(
  title: string,
  description: string,
  dueAt: string,
  priority: "high" | "medium" | "low",
) {
  return request<Task>("/api/tasks", {
    method: "POST",
    body: JSON.stringify({
      title,
      description,
      due_at: dueAt,
      priority,
    }),
  });
}

export function updateTask(
  id: string,
  title: string,
  description: string,
  completed: boolean,
  dueAt: string,
  priority: "high" | "medium" | "low",
) {
  return request<Task>(`/api/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify({
      title,
      description,
      completed,
      due_at: dueAt,
      priority,
    }),
  });
}

export function deleteTask(id: string) {
  return request<void>(`/api/tasks/${id}`, {
    method: "DELETE",
  });
}

export function getSession() {
  return request<{ user: AuthUser }>("/api/auth/session");
}

export function register(email: string, password: string) {
  return request<{ user: AuthUser }>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function login(email: string, password: string) {
  return request<{ user: AuthUser }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function logout() {
  return request<void>("/api/auth/logout", {
    method: "POST",
  });
}
