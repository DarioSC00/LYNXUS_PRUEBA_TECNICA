import type { IHttpClient } from "@/core/interfaces/http";
import type { IUserRepository } from "@/core/interfaces/repositories";
import type { PagedResult, PaginationQuery, User, UserDetail } from "@/domain/types";

export class UserRepository implements IUserRepository {
  constructor(private readonly http: IHttpClient) {}

  async list(params: PaginationQuery = {}): Promise<PagedResult<User>> {
    const { query = "", page = 1, pageSize = 50 } = params;
    const data = await this.http.get<Partial<PagedResult<User>>>("/users/", {
      params: { q: query || undefined, page, page_size: pageSize },
    });

    const items = Array.isArray(data?.items) ? data.items : [];
    return {
      items,
      total: typeof data?.total === "number" ? data.total : items.length,
      page: data?.page ?? page,
      page_size: data?.page_size ?? pageSize,
    };
  }

  getById(id: number): Promise<UserDetail> {
    return this.http.get<UserDetail>(`/users/${id}`);
  }
}
