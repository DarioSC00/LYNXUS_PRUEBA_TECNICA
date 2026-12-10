import { Task, TaskPriority, TaskStatus } from "./types";
import { TASK_PRIORITY_CONFIG, TASK_STATUS_CONFIG } from "./constants";

export function getStatusMetadata(status?: string) {
  if (status && status in TASK_STATUS_CONFIG) {
    return TASK_STATUS_CONFIG[status as TaskStatus];
  }
  return TASK_STATUS_CONFIG.todo;
}

export function getPriorityMetadata(priority?: string) {
  if (priority && priority in TASK_PRIORITY_CONFIG) {
    return TASK_PRIORITY_CONFIG[priority as TaskPriority];
  }
  return TASK_PRIORITY_CONFIG.medium;
}

export function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length > 1) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function formatDate(value?: string | null, withTime = false): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return withTime
    ? date.toLocaleString("en-US", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : date.toLocaleDateString("en-US", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

export function isTaskOverdue(task: Pick<Task, "due_date" | "status">): boolean {
  if (!task.due_date || task.status === "done") return false;
  const due = new Date(task.due_date);
  if (Number.isNaN(due.getTime())) return false;
  return due.getTime() < Date.now();
}

export function extractErrorMessage(err: unknown, fallback = "An unexpected error occurred."): string {
  if (!err) return fallback;
  if (typeof err === "string") return err;

  if (typeof err === "object" && err !== null) {
    const maybeAxios = err as {
      response?: { status?: number; data?: { detail?: unknown; message?: unknown } };
      message?: unknown;
      detail?: unknown;
    };

    const detail = maybeAxios.response?.data?.detail ?? maybeAxios.response?.data?.message ?? maybeAxios.detail;
    if (typeof detail === "string" && detail.trim()) return detail;

    if (Array.isArray(detail) && detail.length > 0) {
      const first = detail[0] as { msg?: string };
      if (first?.msg) return first.msg;
    }

    const status = maybeAxios.response?.status;
    if (status === 401) return "Your session has expired. Please sign in again.";
    if (status === 403) return "You do not have permission to perform this action.";
    if (status === 404) return "Requested resource was not found.";

    if (typeof maybeAxios.message === "string" && maybeAxios.message.trim()) {
      return maybeAxios.message;
    }
  }

  return fallback;
}
