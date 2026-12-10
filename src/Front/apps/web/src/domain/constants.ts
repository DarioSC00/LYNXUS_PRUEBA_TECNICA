import { TaskPriority, TaskStatus } from "./types";

export interface StatusMetadata {
  value: TaskStatus;
  label: string;
  chipColor: "default" | "info" | "success";
  bgColor: string;
  textColor: string;
  borderColor: string;
  accentHex: string;
}

export interface PriorityMetadata {
  value: TaskPriority;
  label: string;
  chipColor: "success" | "warning" | "error";
  bgColor: string;
  textColor: string;
  borderColor: string;
  accentHex: string;
}

/**
 * Open/Closed configuration maps: extend behavior by adding keys rather than
 * duplicating switch statements across UI components.
 */
export const TASK_STATUS_CONFIG: Record<TaskStatus, StatusMetadata> = {
  todo: {
    value: "todo",
    label: "To Do",
    chipColor: "default",
    bgColor: "#f1f5f9",
    textColor: "#334155",
    borderColor: "#cbd5e1",
    accentHex: "#64748b",
  },
  doing: {
    value: "doing",
    label: "In Progress",
    chipColor: "info",
    bgColor: "#e0f2fe",
    textColor: "#0369a1",
    borderColor: "#bae6fd",
    accentHex: "#0284c7",
  },
  done: {
    value: "done",
    label: "Completed",
    chipColor: "success",
    bgColor: "#dcfce7",
    textColor: "#15803d",
    borderColor: "#bbf7d0",
    accentHex: "#16a34a",
  },
};

export const TASK_PRIORITY_CONFIG: Record<TaskPriority, PriorityMetadata> = {
  low: {
    value: "low",
    label: "Low",
    chipColor: "success",
    bgColor: "#ecfdf5",
    textColor: "#047857",
    borderColor: "#a7f3d0",
    accentHex: "#10b981",
  },
  medium: {
    value: "medium",
    label: "Medium",
    chipColor: "warning",
    bgColor: "#fef3c7",
    textColor: "#b45309",
    borderColor: "#fde68a",
    accentHex: "#f59e0b",
  },
  high: {
    value: "high",
    label: "High",
    chipColor: "error",
    bgColor: "#fee2e2",
    textColor: "#b91c1c",
    borderColor: "#fecaca",
    accentHex: "#ef4444",
  },
};

export const TASK_STATUS_OPTIONS = Object.values(TASK_STATUS_CONFIG);
export const TASK_PRIORITY_OPTIONS = Object.values(TASK_PRIORITY_CONFIG);

export const STORAGE_KEYS = {
  ACCESS_TOKEN: "access_token",
  USER: "user",
  REFRESH_TOKEN: "refresh_token",
} as const;
