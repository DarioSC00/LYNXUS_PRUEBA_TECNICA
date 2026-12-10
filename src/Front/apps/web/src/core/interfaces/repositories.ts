import type {
  AuthSession,
  Comment,
  CreateCommentInput,
  CreateProjectInput,
  CreateTaskInput,
  LoginCredentials,
  PagedResult,
  PaginationQuery,
  Project,
  ProjectDetail,
  RegisterPayload,
  RegisterResult,
  Task,
  TaskFilter,
  UpdateProjectInput,
  UpdateTaskInput,
  User,
  UserDetail,
} from "@/domain/types";

/**
 * Interface Segregation Principle (ISP):
 * Focused, cohesive repository contracts per domain aggregate.
 */

export interface IAuthRepository {
  login(credentials: LoginCredentials): Promise<AuthSession>;
  register(payload: RegisterPayload): Promise<RegisterResult>;
}

export interface IUserRepository {
  list(params?: PaginationQuery): Promise<PagedResult<User>>;
  getById(id: number): Promise<UserDetail>;
}

export interface IProjectRepository {
  list(params?: PaginationQuery): Promise<PagedResult<Project>>;
  getById(id: number): Promise<ProjectDetail>;
  create(payload: CreateProjectInput): Promise<Project>;
  update(id: number, payload: UpdateProjectInput): Promise<Project>;
  remove(id: number): Promise<void>;
  getMembers(projectId: number): Promise<User[]>;
  addMember(projectId: number, userId: number): Promise<User>;
  removeMember(projectId: number, userId: number): Promise<void>;
  getComments(projectId: number): Promise<Comment[]>;
  addComment(projectId: number, payload: CreateCommentInput): Promise<Comment>;
  deleteComment(commentId: number): Promise<void>;
}

export interface ITaskRepository {
  listByProject(projectId: number, filter?: Omit<TaskFilter, "projectId">): Promise<Task[]>;
  listAll(filter?: TaskFilter): Promise<Task[]>;
  getById(taskId: number): Promise<Task>;
  create(projectId: number, payload: CreateTaskInput): Promise<Task>;
  update(taskId: number, payload: UpdateTaskInput): Promise<Task>;
  remove(taskId: number): Promise<void>;
}

export interface ICommentRepository {
  listByTask(taskId: number): Promise<Comment[]>;
  createForTask(taskId: number, payload: CreateCommentInput): Promise<Comment>;
  deleteTaskComment(commentId: number): Promise<void>;
}
