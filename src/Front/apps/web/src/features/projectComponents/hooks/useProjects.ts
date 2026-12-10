"use client";

import { useCallback, useEffect, useState } from "react";
import { arrayMove } from "@dnd-kit/sortable";
import type { DragEndEvent } from "@dnd-kit/core";
import { toast } from "react-toastify";
import { useServices } from "@/core/di/ServiceProvider";
import type { Project, Task } from "@/domain/types";
import { extractErrorMessage } from "@/domain/formatters";

export function useProjects(pageSize = 6) {
  const { projects: projectRepo } = useServices();

  const [projects, setProjects] = useState<Project[]>([]);
  const [tasksByProject, setTasksByProject] = useState<Record<number, Task[]>>({});
  const [tasksLoading, setTasksLoading] = useState<Record<number, boolean>>({});
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [refreshTick, setRefreshTick] = useState(0);

  const refreshProjects = useCallback(() => {
    setRefreshTick((t) => t + 1);
  }, []);

  const reloadTasksFor = useCallback(
    async (projectId: number) => {
      setTasksLoading((prev) => ({ ...prev, [projectId]: true }));
      try {
        const detail = await projectRepo.getById(projectId);
        setTasksByProject((prev) => ({ ...prev, [projectId]: detail.tasks ?? [] }));
      } catch (err) {
        toast.error(extractErrorMessage(err, "Could not reload project tasks."));
      } finally {
        setTasksLoading((prev) => ({ ...prev, [projectId]: false }));
      }
    },
    [projectRepo]
  );

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const paged = await projectRepo.list({
          query: searchQuery,
          page: currentPage,
          pageSize,
        });
        if (!active) return;

        setProjects(paged.items);
        setTotalItems(paged.total);

        const details = await Promise.allSettled(
          paged.items.map((p) => projectRepo.getById(p.id))
        );
        if (!active) return;

        setTasksByProject((prev) => {
          const next = { ...prev };
          paged.items.forEach((p, index) => {
            const res = details[index];
            if (res?.status === "fulfilled") {
              next[p.id] = res.value.tasks ?? [];
            } else if (!next[p.id]) {
              next[p.id] = [];
            }
          });
          return next;
        });
      } catch (err) {
        if (!active) return;
        toast.error(extractErrorMessage(err, "Could not load projects."));
        setProjects([]);
        setTotalItems(0);
      } finally {
        if (active) setLoading(false);
      }
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [projectRepo, searchQuery, currentPage, pageSize, refreshTick]);

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  }, []);

  const toggleExpand = useCallback(
    async (projectId: number) => {
      const nextOpen = !expanded[projectId];
      setExpanded((prev) => ({ ...prev, [projectId]: nextOpen }));
      if (nextOpen && !tasksByProject[projectId]) {
        await reloadTasksFor(projectId);
      }
    },
    [expanded, reloadTasksFor, tasksByProject]
  );

  const reorderProjectTasks = useCallback((projectId: number, event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setTasksByProject((prev) => {
      const list = prev[projectId] ?? [];
      const oldIndex = list.findIndex((t) => t.id === active.id);
      const newIndex = list.findIndex((t) => t.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return prev;
      return { ...prev, [projectId]: arrayMove(list, oldIndex, newIndex) };
    });
    toast.success("Task order updated");
  }, []);

  return {
    projects,
    tasksByProject,
    tasksLoading,
    expanded,
    loading,
    searchQuery,
    currentPage,
    totalItems,
    pageSize,
    setCurrentPage,
    handleSearchChange,
    toggleExpand,
    reloadTasksFor,
    refreshProjects,
    reorderProjectTasks,
  };
}
