"use client";

import { useCallback, useState } from "react";
import { usePathname } from "next/navigation";
import { useServices } from "@/core/di/ServiceProvider";
import { useAuth } from "@/providers/AuthProvider";
import type { AIWorkspaceSnapshot } from "@/domain/types";

/**
 * Fetches a compact live snapshot of projects and tasks so Lynxus AI Copilot
 * can reason over real user workspace data.
 */
export function useWorkspaceSnapshot() {
  const { projects } = useServices();
  const { user } = useAuth();
  const pathname = usePathname();
  const [snapshot, setSnapshot] = useState<AIWorkspaceSnapshot | null>(null);
  const [loadingSnapshot, setLoadingSnapshot] = useState(false);

  const loadSnapshot = useCallback(async (): Promise<AIWorkspaceSnapshot> => {
    setLoadingSnapshot(true);
    try {
      const list = await projects.list({ page: 1, pageSize: 20 });
      const details = await Promise.allSettled(
        list.items.map((proj) => projects.getById(proj.id))
      );

      const enrichedProjects = list.items.map((proj, idx) => {
        const res = details[idx];
        const detail = res?.status === "fulfilled" ? res.value : null;
        return {
          id: proj.id,
          name: proj.name,
          description: proj.description,
          archived: proj.archived,
          memberCount: detail?.members?.length ?? 0,
          tasks: (detail?.tasks ?? []).map((t) => ({
            id: t.id,
            title: t.title,
            status: t.status,
            priority: t.priority,
            due_date: t.due_date,
          })),
        };
      });

      const nextSnapshot: AIWorkspaceSnapshot = {
        userName: user?.name ?? user?.email ?? "Workspace User",
        currentRoute: pathname ?? "/",
        projects: enrichedProjects,
      };
      setSnapshot(nextSnapshot);
      return nextSnapshot;
    } finally {
      setLoadingSnapshot(false);
    }
  }, [pathname, projects, user?.email, user?.name]);

  return { snapshot, loadingSnapshot, loadSnapshot };
}
