"use client";

import { useCallback, useEffect, useState } from "react";
import { arrayMove } from "@dnd-kit/sortable";
import type { DragEndEvent } from "@dnd-kit/core";
import { toast } from "react-toastify";
import { useServices } from "@/core/di/ServiceProvider";
import type { Project, Task, TaskPriority, TaskStatus } from "@/domain/types";
import { extractErrorMessage } from "@/domain/formatters";

export function useTasks() {
  const { tasks: taskRepo, projects: projectRepo } = useServices();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [projectIdFilter, setProjectIdFilter] = useState<number | "">("");
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "">("");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "">("");
  const [refreshTick, setRefreshTick] = useState(0);

  const refresh = useCallback(() => {
    setRefreshTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    projectRepo
      .list({ page: 1, pageSize: 100 })
      .then((res) => {
        if (active) setProjects(res.items);
      })
      .catch(() => {
        if (active) setProjects([]);
      });
    return () => {
      active = false;
    };
  }, [projectRepo]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const items = await taskRepo.listAll({
          projectId: projectIdFilter === "" ? undefined : projectIdFilter,
          query: query || undefined,
          status: statusFilter || undefined,
          priority: priorityFilter || undefined,
        });
        if (!active) return;

        const projectNameById = new Map(projects.map((p) => [p.id, p.name]));
        setTasks(
          items.map((t) => ({
            ...t,
            project_name: t.project_name ?? (t.project_id ? projectNameById.get(t.project_id) : undefined),
          }))
        );
      } catch (err) {
        if (!active) return;
        toast.error(extractErrorMessage(err, "Could not load tasks."));
        setTasks([]);
      } finally {
        if (active) setLoading(false);
      }
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [taskRepo, projects, projectIdFilter, query, statusFilter, priorityFilter, refreshTick]);

  const reorderTasks = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setTasks((prev) => {
      const oldIndex = prev.findIndex((t) => t.id === active.id);
      const newIndex = prev.findIndex((t) => t.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return prev;
      return arrayMove(prev, oldIndex, newIndex);
    });
    toast.success("Task reordered");
  }, []);

  const updateTaskStatus = useCallback(
    async (taskId: number, status: TaskStatus) => {
      try {
        await taskRepo.update(taskId, { status });
        setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)));
        toast.success("Task status updated");
      } catch (err) {
        toast.error(extractErrorMessage(err, "Could not update task status."));
      }
    },
    [taskRepo]
  );

  return {
    tasks,
    projects,
    loading,
    query,
    projectIdFilter,
    statusFilter,
    priorityFilter,
    setQuery,
    setProjectIdFilter,
    setStatusFilter,
    setPriorityFilter,
    refresh,
    reorderTasks,
    updateTaskStatus,
  };
}
