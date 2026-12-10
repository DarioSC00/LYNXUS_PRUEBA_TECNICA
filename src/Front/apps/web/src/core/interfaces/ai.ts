import type {
  AIAssistantResponse,
  AIRequestMode,
  AIWorkspaceSnapshot,
} from "@/domain/types";

export interface AIQueryInput {
  mode: AIRequestMode;
  prompt?: string;
  projectId?: number;
  projectName?: string;
  projectDescription?: string;
  workspace: AIWorkspaceSnapshot;
}

export interface IAIAssistantService {
  ask(input: AIQueryInput): Promise<AIAssistantResponse>;
}
