import { useCallback, useEffect, useState } from "react";
import { AuthPage } from "./pages/AuthPage";
import { RemindersPage } from "./pages/Reminders";
import { TasksPage } from "./pages/TasksPage";
import { getSession, logout } from "./services/api";

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [route, setRoute] = useState(window.location.pathname);

  const navigate = useCallback((path: string) => {
    window.history.pushState({}, "", path);
    setRoute(path);
  }, []);

  const checkSession = useCallback(async () => {
    try {
      await getSession();
      setIsAuthenticated(true);
      const currentPath = window.location.pathname;
      const nextPath =
        currentPath === "/reminders" || currentPath === "/tasks"
          ? currentPath
          : "/tasks";
      window.history.replaceState({}, "", nextPath);
      setRoute(nextPath);
    } catch {
      setIsAuthenticated(false);
      window.history.replaceState({}, "", "/login");
      setRoute("/login");
    }
  }, []);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  useEffect(() => {
    const handlePopState = () => setRoute(window.location.pathname);
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  async function handleLogout() {
    await logout();
    setIsAuthenticated(false);
    navigate("/login");
  }

  if (isAuthenticated === null) {
    return <main className="auth-page">Carregando…</main>;
  }

  if (!isAuthenticated) {
    return <AuthPage onAuthenticated={() => void checkSession()} />;
  }

  if (route === "/reminders") {
    return (
      <RemindersPage
        onLogout={() => void handleLogout()}
        onOpenTasks={() => navigate("/tasks")}
      />
    );
  }

  return (
    <TasksPage
      onOpenReminders={() => navigate("/reminders")}
      onLogout={() => void handleLogout()}
    />
  );
}
