import type { IHttpClient } from "@/core/interfaces/http";
import type { IProjectRepository, ITaskRepository } from "@/core/interfaces/repositories";
import type { CreateTaskInput, Task, TaskFilter, UpdateTaskInput } from "@/domain/types";

export class TaskRepository implements ITaskRepository {
  constructor(
    private readonly http: IHttpClient,
    private readonly projects: IProjectRepository
  ) {}

  async listByProject(projectId: number, filter: Omit<TaskFilter, "projectId"> = {}): Promise<Task[]> {
    const { query, status, priority, overdue, skip = 0, limit = 100 } = filter;
    const data = await this.http.get<Task[] | { items?: Task[] }>(`/projects/${projectId}/tasks`, {
      params: {
        search: query || undefined,
        status: status || undefined,
        priority: priority || undefined,
        overdue: overdue !== undefined ? overdue : undefined,
        skip,
        limit,
      },
    });

    if (Array.isArray(data)) return data;
    return Array.isArray(data?.items) ? data.items : [];
  }

  /**
   * The backend exposes tasks scoped per project (`/projects/{id}/tasks`).
   * When `projectId` is omitted, aggregate across visible projects so the
   * global `/task` view and Dashboard work seamlessly.
   */
  async listAll(filter: TaskFilter = {}): Promise<Task[]> {
    if (filter.projectId) {
      return this.listByProject(filter.projectId, filter);
    }

    const projectPage = await this.projects.list({ page: 1, pageSize: 100 });
    if (projectPage.items.length === 0) return [];

    const results = await Promise.allSettled(
      projectPage.items.map(async (project) => {
        const tasks = await this.listByProject(project.id, filter);
        return tasks.map((task) => ({
          ...task,
          project_id: task.project_id ?? project.id,
          project_name: project.name,
        }));
      })
    );

    const combined: Task[] = [];
    for (const result of results) {
      if (result.status === "fulfilled") {
        combined.push(...result.value);
      }
    }

    return combined;
  }

  getById(taskId: number): Promise<Task> {
    return this.http.get<Task>(`/tasks/${taskId}`);
  }

  create(projectId: number, payload: CreateTaskInput): Promise<Task> {
    return this.http.post<Task, CreateTaskInput>(`/projects/${projectId}/tasks`, payload);
  }

  update(taskId: number, payload: UpdateTaskInput): Promise<Task> {
    return this.http.put<Task, UpdateTaskInput>(`/tasks/${taskId}`, payload);
  }

  async remove(taskId: number): Promise<void> {
    await this.http.delete(`/tasks/${taskId}`);
  }
}
