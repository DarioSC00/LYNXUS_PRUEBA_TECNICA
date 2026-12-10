"use client";

import React, { createContext, useContext, useMemo } from "react";
import { useRouter } from "next/navigation";
import type {
  IAuthRepository,
  ICommentRepository,
  IProjectRepository,
  ITaskRepository,
  IUserRepository,
} from "@/core/interfaces/repositories";
import type { IStorageService } from "@/core/interfaces/storage";
import type { IAIAssistantService } from "@/core/interfaces/ai";
import { BrowserStorageService } from "@/infrastructure/storage/browserStorageService";
import { AxiosHttpClient } from "@/infrastructure/http/axiosHttpClient";
import { AuthRepository } from "@/infrastructure/repositories/authRepository";
import { UserRepository } from "@/infrastructure/repositories/userRepository";
import { ProjectRepository } from "@/infrastructure/repositories/projectRepository";
import { TaskRepository } from "@/infrastructure/repositories/taskRepository";
import { CommentRepository } from "@/infrastructure/repositories/commentRepository";
import { AIAssistantService } from "@/infrastructure/ai/aiAssistantService";

export interface ServiceContainer {
  storage: IStorageService;
  auth: IAuthRepository;
  users: IUserRepository;
  projects: IProjectRepository;
  tasks: ITaskRepository;
  comments: ICommentRepository;
  ai: IAIAssistantService;
}

const ServiceContext = createContext<ServiceContainer | null>(null);

export function ServiceProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const services = useMemo<ServiceContainer>(() => {
    const storage = new BrowserStorageService();
    const http = new AxiosHttpClient({
      storage,
      onUnauthorized: () => {
        if (typeof window !== "undefined" && window.location.pathname !== "/login") {
          router.replace("/login");
        }
      },
    });

    const projects = new ProjectRepository(http);

    return {
      storage,
      auth: new AuthRepository(http),
      users: new UserRepository(http),
      projects,
      tasks: new TaskRepository(http, projects),
      comments: new CommentRepository(http),
      ai: new AIAssistantService(),
    };
  }, [router]);

  return <ServiceContext.Provider value={services}>{children}</ServiceContext.Provider>;
}

export function useServices(): ServiceContainer {
  const ctx = useContext(ServiceContext);
  if (!ctx) {
    throw new Error("useServices must be used inside ServiceProvider");
  }
  return ctx;
}
