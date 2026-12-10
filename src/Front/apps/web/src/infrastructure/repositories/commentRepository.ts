import axios from "axios";
import type { IHttpClient } from "@/core/interfaces/http";
import type { ICommentRepository } from "@/core/interfaces/repositories";
import type { Comment, CreateCommentInput } from "@/domain/types";

export class CommentRepository implements ICommentRepository {
  constructor(private readonly http: IHttpClient) {}

  async listByTask(taskId: number): Promise<Comment[]> {
    try {
      const data = await this.http.get<Comment[] | { items?: Comment[] }>(`/tasks/${taskId}/comments`);
      if (Array.isArray(data)) return data;
      return Array.isArray(data?.items) ? data.items : [];
    } catch (err) {
      if (axios.isAxiosError(err) && (err.response?.status === 404 || err.response?.status === 403)) {
        return [];
      }
      throw err;
    }
  }

  createForTask(taskId: number, payload: CreateCommentInput): Promise<Comment> {
    return this.http.post<Comment, CreateCommentInput>(`/tasks/${taskId}/comments`, payload);
  }

  async deleteTaskComment(commentId: number): Promise<void> {
    await this.http.delete(`/comments/${commentId}`);
  }
}
