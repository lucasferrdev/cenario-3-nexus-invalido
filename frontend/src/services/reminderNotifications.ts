import type { Reminder } from "./api";

export async function requestNotificationPermission() {
  if (typeof Notification === "undefined") {
    return false;
  }

  if (Notification.permission === "granted") {
    return true;
  }
  if (Notification.permission === "denied") {
    return false;
  }

  return (await Notification.requestPermission()) === "granted";
}

export function watchReminders(
  reminders: Reminder[],
  onDue: (reminder: Reminder) => void,
) {
  const notified = new Set<string>();

  function checkDueReminders() {
    const now = Date.now();
    for (const reminder of reminders) {
      if (
        reminder.status === "pending" &&
        new Date(reminder.scheduled_at).getTime() <= now &&
        !notified.has(reminder.id)
      ) {
        notified.add(reminder.id);
        if (
          typeof Notification !== "undefined" &&
          Notification.permission === "granted"
        ) {
          new Notification(`Lembrete: ${reminder.task_title}`, {
            body: "O horário deste lembrete chegou.",
          });
        }
        onDue(reminder);
      }
    }
  }

  checkDueReminders();
  const interval = window.setInterval(checkDueReminders, 30_000);
  return () => window.clearInterval(interval);
}
