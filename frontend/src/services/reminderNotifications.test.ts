import { afterEach, describe, expect, it, vi } from "vitest";
import {
  requestNotificationPermission,
  watchReminders,
} from "./reminderNotifications";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("notificações de lembrete", () => {
  it("reconhece permissão concedida", async () => {
    vi.stubGlobal("Notification", {
      permission: "granted",
      requestPermission: vi.fn(),
    });

    await expect(requestNotificationPermission()).resolves.toBe(true);
  });

  it("reconhece permissão negada", async () => {
    vi.stubGlobal("Notification", {
      permission: "denied",
      requestPermission: vi.fn(),
    });

    await expect(requestNotificationPermission()).resolves.toBe(false);
  });

  it("usa fallback quando Notification API não está disponível", async () => {
    vi.stubGlobal("Notification", undefined);

    await expect(requestNotificationPermission()).resolves.toBe(false);
  });

  it("mostra notificação quando a permissão foi concedida", () => {
    const NotificationMock = vi.fn();
    Object.assign(NotificationMock, {
      permission: "granted",
      requestPermission: vi.fn(),
    });
    vi.stubGlobal("Notification", NotificationMock);
    const onDue = vi.fn();

    const stop = watchReminders(
      [
        {
          id: "reminder-1",
          task_id: "task-1",
          task_title: "Comprar pão",
          scheduled_at: "2020-01-01T10:00:00.000Z",
          status: "pending",
        },
      ],
      onDue,
    );

    expect(NotificationMock).toHaveBeenCalledOnce();
    expect(onDue).toHaveBeenCalledOnce();
    stop();
  });

  it("usa fallback em interface quando a permissão foi negada", () => {
    vi.stubGlobal("Notification", {
      permission: "denied",
      requestPermission: vi.fn(),
    });
    const onDue = vi.fn();

    const stop = watchReminders(
      [
        {
          id: "reminder-1",
          task_id: "task-1",
          task_title: "Comprar pão",
          scheduled_at: "2020-01-01T10:00:00.000Z",
          status: "pending",
        },
      ],
      onDue,
    );

    expect(onDue).toHaveBeenCalledOnce();
    stop();
  });
});
