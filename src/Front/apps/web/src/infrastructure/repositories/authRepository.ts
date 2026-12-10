import type { IHttpClient } from "@/core/interfaces/http";
import type { IAuthRepository } from "@/core/interfaces/repositories";
import type {
  AuthSession,
  LoginCredentials,
  RegisterPayload,
  RegisterResult,
} from "@/domain/types";

export class AuthRepository implements IAuthRepository {
  constructor(private readonly http: IHttpClient) {}

  login(credentials: LoginCredentials): Promise<AuthSession> {
    return this.http.post<AuthSession, LoginCredentials>("/users/login", credentials);
  }

  register(payload: RegisterPayload): Promise<RegisterResult> {
    return this.http.post<RegisterResult, RegisterPayload>("/users/register", payload);
  }
}
