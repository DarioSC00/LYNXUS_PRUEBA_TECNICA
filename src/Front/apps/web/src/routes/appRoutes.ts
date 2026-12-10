export const APP_ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
} as const;

export const ROUTE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/project": "Projects",
  "/task": "Tasks",
  "/user": "Team Members",
  "/profile": "My Profile",
  "/ai": "Lynxus AI",
  "/comment": "Activity",
};
