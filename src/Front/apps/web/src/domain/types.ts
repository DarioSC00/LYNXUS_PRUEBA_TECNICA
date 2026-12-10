/**
 * Domain models representing core entities of Lynxus Task Manager.
 * Single source of truth shared across repositories, hooks, and UI components.
 */

export type TaskStatus = "todo" | "doing" | "done";
export type TaskPriority = "low" | "medium" | "high";

export interface User {
  id: number;
  email: string;
  name?: string | null;
  is_active?: boolean;
  created_at?: string;
}

export interface UserProjectSummary {
  id: number;
  name: string;
  description?: string | null;
  role?: "owner" | "member" | string;
}

export interface UserTaskSummary {
  id: number;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date?: string | null;
  project_id?: number;
}

export interface UserDetail extends User {
  projects?: UserProjectSummary[];
  tasks?: UserTaskSummary[];
}

export interface AuthSession {
  access_token: string;
  token_type: string;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface RegisterResult {
  message: string;
  user: User;
}

export interface Comment {
  id: number;
  body: string;
  task_id?: number | null;
  project_id?: number | null;
  author_id?: number;
  author?: User | null;
  created_at?: string;
}

export interface CreateCommentInput {
  body: string;
}

export interface Task {
  id: number;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date?: string | null;
  assignee_id?: number | null;
  project_id?: number;
  project_name?: string;
  assignee?: User | null;
  comments?: Comment[];
  created_at?: string;
  updated_at?: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string | null;
  assignee_id?: number | null;
}

export type UpdateTaskInput = Partial<CreateTaskInput>;

export interface TaskFilter {
  projectId?: number;
  query?: string;
  status?: TaskStatus | "";
  priority?: TaskPriority | "";
  overdue?: boolean;
  skip?: number;
  limit?: number;
}

export interface Project {
  id: number;
  name: string;
  description?: string | null;
  owner_id?: number;
  archived?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ProjectDetail extends Project {
  owner?: User | null;
  members?: User[];
  tasks?: Task[];
  comments?: Comment[];
}

export interface CreateProjectInput {
  name: string;
  description?: string;
}

export interface UpdateProjectInput {
  name?: string;
  description?: string;
}

export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface PaginationQuery {
  query?: string;
  page?: number;
  pageSize?: number;
}

export type AIRequestMode = "chat" | "analyze" | "suggest-tasks" | "project-summary";

export interface AIWorkspaceSnapshot {
  userName?: string;
  currentRoute?: string;
  projects: Array<{
    id: number;
    name: string;
    description?: string | null;
    archived?: boolean;
    memberCount: number;
    tasks: Array<{
      id: number;
      title: string;
      status: TaskStatus;
      priority: TaskPriority;
      due_date?: string | null;
    }>;
  }>;
}

export interface AITaskSuggestion {
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
}

export interface AIInsight {
  id: string;
  severity: "info" | "warning" | "critical" | "success";
  title: string;
  detail: string;
  actionLabel?: string;
  actionRoute?: string;
}

export interface AIAssistantResponse {
  reply: string;
  provider: "llm" | "local-engine";
  healthScore?: number;
  insights?: AIInsight[];
  suggestedTasks?: AITaskSuggestion[];
  followUpPrompts?: string[];
}

export interface AIChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  provider?: "llm" | "local-engine";
  suggestedTasks?: AITaskSuggestion[];
  insights?: AIInsight[];
  followUpPrompts?: string[];
}
