import type { IHttpClient } from "@/core/interfaces/http";
import type { IProjectRepository } from "@/core/interfaces/repositories";
import type {
  Comment,
  CreateCommentInput,
  CreateProjectInput,
  PagedResult,
  PaginationQuery,
  Project,
  ProjectDetail,
  UpdateProjectInput,
  User,
} from "@/domain/types";

export class ProjectRepository implements IProjectRepository {
  constructor(private readonly http: IHttpClient) {}

  async list(params: PaginationQuery = {}): Promise<PagedResult<Project>> {
    const { query = "", page = 1, pageSize = 50 } = params;
    const skip = (page - 1) * pageSize;

    const data = await this.http.get<Partial<PagedResult<Project>> | Project[]>("/projects/", {
      params: {
        search: query || undefined,
        skip,
        limit: pageSize,
      },
    });

    if (Array.isArray(data)) {
      return { items: data, total: data.length, page, page_size: pageSize };
    }

    const items = Array.isArray(data?.items) ? data.items : [];
    return {
      items,
      total: typeof data?.total === "number" ? data.total : items.length,
      page: data?.page ?? page,
      page_size: data?.page_size ?? pageSize,
    };
  }

  getById(id: number): Promise<ProjectDetail> {
    return this.http.get<ProjectDetail>(`/projects/${id}`);
  }

  create(payload: CreateProjectInput): Promise<Project> {
    return this.http.post<Project, CreateProjectInput>("/projects/", payload);
  }

  update(id: number, payload: UpdateProjectInput): Promise<Project> {
    return this.http.put<Project, UpdateProjectInput>(`/projects/${id}`, payload);
  }

  async remove(id: number): Promise<void> {
    await this.http.delete(`/projects/${id}`);
  }

  async getMembers(projectId: number): Promise<User[]> {
    const data = await this.http.get<User[]>(`/projects/${projectId}/members`);
    return Array.isArray(data) ? data : [];
  }

  addMember(projectId: number, userId: number): Promise<User> {
    return this.http.post<User, { user_id: number }>(`/projects/${projectId}/members`, {
      user_id: userId,
    });
  }

  async removeMember(projectId: number, userId: number): Promise<void> {
    await this.http.delete(`/projects/${projectId}/members/${userId}`);
  }

  async getComments(projectId: number): Promise<Comment[]> {
    const data = await this.http.get<Comment[]>(`/projects/${projectId}/comments`);
    return Array.isArray(data) ? data : [];
  }

  addComment(projectId: number, payload: CreateCommentInput): Promise<Comment> {
    return this.http.post<Comment, CreateCommentInput>(`/projects/${projectId}/comments`, payload);
  }

  async deleteComment(commentId: number): Promise<void> {
    await this.http.delete(`/projects/comments/${commentId}`);
  }
}
