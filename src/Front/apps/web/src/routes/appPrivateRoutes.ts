export interface ProtectedNavItem {
  href: string;
  label: string;
  description: string;
  iconKey: "dashboard" | "project" | "task" | "user" | "ai";
  badge?: string;
}

export const PROTECTED_ROUTES = {
  DASHBOARD: "/dashboard",
  PROJECTS: "/project",
  TASKS: "/task",
  USERS: "/user",
  PROFILE: "/profile",
  AI: "/ai",
  COMMENTS: "/comment",
} as const;

export const SIDEBAR_NAV_ITEMS: ProtectedNavItem[] = [
  {
    href: PROTECTED_ROUTES.DASHBOARD,
    label: "Dashboard",
    description: "Overview & KPIs",
    iconKey: "dashboard",
  },
  {
    href: PROTECTED_ROUTES.PROJECTS,
    label: "Projects",
    description: "Manage collaborative spaces",
    iconKey: "project",
  },
  {
    href: PROTECTED_ROUTES.TASKS,
    label: "Tasks",
    description: "List & Kanban board",
    iconKey: "task",
  },
  {
    href: PROTECTED_ROUTES.USERS,
    label: "Team",
    description: "Members & workload",
    iconKey: "user",
  },
  {
    href: PROTECTED_ROUTES.AI,
    label: "Lynxus AI",
    description: "Smart workspace copilot",
    iconKey: "ai",
    badge: "AI",
  },
];
