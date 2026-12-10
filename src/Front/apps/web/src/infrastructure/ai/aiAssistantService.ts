import type { AIAssistantResponse } from "@/domain/types";
import type { AIQueryInput, IAIAssistantService } from "@/core/interfaces/ai";

/**
 * Frontend client for Lynxus AI Copilot (`/api/ai`).
 * Keeps AI communication decoupled from UI components (DIP).
 */
export class AIAssistantService implements IAIAssistantService {
  async ask(input: AIQueryInput): Promise<AIAssistantResponse> {
    const response = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });

    if (!response.ok) {
      throw new Error("Could not reach Lynxus AI assistant.");
    }

    return (await response.json()) as AIAssistantResponse;
  }
}
