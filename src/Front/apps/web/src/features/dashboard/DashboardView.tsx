"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Grid,
  LinearProgress,
  Paper,
  Typography,
} from "@mui/material";
import AssignmentIcon from "@mui/icons-material/Assignment";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import FolderIcon from "@mui/icons-material/Folder";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useServices } from "@/core/di/ServiceProvider";
import { useAuth } from "@/providers/AuthProvider";
import type { AIAssistantResponse, ProjectDetail, Task } from "@/domain/types";
import { formatDate, isTaskOverdue } from "@/domain/formatters";
import { PROTECTED_ROUTES } from "@/routes/appPrivateRoutes";
import { PageHeader } from "@/shared/components/PageHeader";
import { StatCard } from "@/shared/components/StatCard";
import { StatusChip } from "@/shared/components/StatusChip";
import { PriorityChip } from "@/shared/components/PriorityChip";

export function DashboardView() {
  const { projects: projectRepo, ai } = useServices();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [projectDetails, setProjectDetails] = useState<ProjectDetail[]>([]);
  const [aiSummary, setAiSummary] = useState<AIAssistantResponse | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const list = await projectRepo.list({ page: 1, pageSize: 20 });
        const results = await Promise.allSettled(
          list.items.map((p) => projectRepo.getById(p.id))
        );
        if (!active) return;

        const details: ProjectDetail[] = [];
        results.forEach((r) => {
          if (r.status === "fulfilled") details.push(r.value);
        });
        setProjectDetails(details);

        const aiResp = await ai.ask({
          mode: "analyze",
          workspace: {
            userName: user?.name ?? user?.email ?? "Workspace User",
            currentRoute: "/dashboard",
            projects: details.map((d) => ({
              id: d.id,
              name: d.name,
              description: d.description,
              archived: d.archived,
              memberCount: d.members?.length ?? 0,
              tasks: (d.tasks ?? []).map((t) => ({
                id: t.id,
                title: t.title,
                status: t.status,
                priority: t.priority,
                due_date: t.due_date,
              })),
            })),
          },
        });
        if (active) setAiSummary(aiResp);
      } catch {
        // Keep graceful dashboard state
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [ai, projectRepo, user?.email, user?.name]);

  const allTasks: Array<Task & { projectName: string }> = projectDetails.flatMap((p) =>
    (p.tasks ?? []).map((t) => ({ ...t, projectName: p.name }))
  );
  const doneCount = allTasks.filter((t) => t.status === "done").length;
  const openCount = allTasks.length - doneCount;
  const overdueTasks = allTasks.filter((t) => isTaskOverdue(t));
  const completionPct = allTasks.length > 0 ? Math.round((doneCount / allTasks.length) * 100) : 0;

  const urgentTasks = allTasks
    .filter((t) => t.status !== "done")
    .sort((a, b) => {
      const aOverdue = isTaskOverdue(a) ? 0 : 1;
      const bOverdue = isTaskOverdue(b) ? 0 : 1;
      if (aOverdue !== bOverdue) return aOverdue - bOverdue;
      const weight = { high: 0, medium: 1, low: 2 };
      return (weight[a.priority] ?? 2) - (weight[b.priority] ?? 2);
    })
    .slice(0, 5);

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <PageHeader
        title={`Welcome back, ${user?.name || "Team Member"}`}
        subtitle="Here is your live workspace summary across projects, deadlines, and AI health insights."
        actions={
          <>
            <Button
              component={Link}
              href={PROTECTED_ROUTES.AI}
              variant="outlined"
              startIcon={<AutoAwesomeIcon />}
            >
              Open Lynxus AI
            </Button>
            <Button component={Link} href={PROTECTED_ROUTES.PROJECTS} variant="contained">
              Go to Projects
            </Button>
          </>
        }
      />

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {/* KPI Row */}
          <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <StatCard
                title="Active Projects"
                value={projectDetails.filter((p) => !p.archived).length}
                subtitle={`${projectDetails.length} total workspace projects`}
                icon={<FolderIcon />}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <StatCard
                title="Open Tasks"
                value={openCount}
                subtitle={`${allTasks.length} total tasks tracked`}
                icon={<AssignmentIcon />}
                accentColor="#0ea5e9"
                bgTint="rgba(14, 165, 233, 0.12)"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <StatCard
                title="Completion Rate"
                value={`${completionPct}%`}
                subtitle={`${doneCount} completed task${doneCount !== 1 ? "s" : ""}`}
                icon={<CheckCircleIcon />}
                accentColor="#10b981"
                bgTint="rgba(16, 185, 129, 0.12)"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <StatCard
                title="Overdue Alerts"
                value={overdueTasks.length}
                subtitle={overdueTasks.length === 0 ? "All schedules on track" : "Requires immediate attention"}
                icon={<WarningAmberIcon />}
                accentColor={overdueTasks.length > 0 ? "#ef4444" : "#10b981"}
                bgTint={overdueTasks.length > 0 ? "rgba(239, 68, 68, 0.12)" : "rgba(16, 185, 129, 0.12)"}
              />
            </Grid>
          </Grid>

          <Grid container spacing={3}>
            {/* Project Progress */}
            <Grid size={{ xs: 12, lg: 7 }}>
              <Card elevation={0} sx={{ height: "100%" }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2.5 }}>
                    <Typography variant="h6" fontWeight={700}>
                      Project Progress
                    </Typography>
                    <Button
                      component={Link}
                      href={PROTECTED_ROUTES.PROJECTS}
                      size="small"
                      endIcon={<ArrowForwardIcon />}
                    >
                      All Projects
                    </Button>
                  </Box>

                  {projectDetails.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" py={4} textAlign="center">
                      No projects yet. Create your first project to start tracking progress.
                    </Typography>
                  ) : (
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                      {projectDetails.slice(0, 5).map((proj) => {
                        const tasks = proj.tasks ?? [];
                        const done = tasks.filter((t) => t.status === "done").length;
                        const pct = tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0;

                        return (
                          <Paper
                            key={proj.id}
                            elevation={0}
                            sx={{ p: 2, border: "1px solid #e2e8f0", bgcolor: "#f8fafc" }}
                          >
                            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                              <Typography variant="subtitle2" fontWeight={700}>
                                {proj.name}
                              </Typography>
                              <Typography variant="caption" fontWeight={700} color="primary.main">
                                {done}/{tasks.length} tasks ({pct}%)
                              </Typography>
                            </Box>
                            <LinearProgress
                              variant="determinate"
                              value={pct}
                              sx={{ height: 8, borderRadius: 4, bgcolor: "#e2e8f0" }}
                            />
                          </Paper>
                        );
                      })}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* AI Health + Urgent Queue */}
            <Grid size={{ xs: 12, lg: 5 }}>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                {/* AI Brief Card */}
                <Card
                  elevation={0}
                  sx={{
                    background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                    color: "#ffffff",
                    border: "none",
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <AutoAwesomeIcon />
                        <Typography variant="h6" fontWeight={700}>
                          AI Workspace Health
                        </Typography>
                      </Box>
                      {typeof aiSummary?.healthScore === "number" && (
                        <Chip
                          label={`${aiSummary.healthScore}/100`}
                          size="small"
                          sx={{
                            bgcolor: "rgba(255,255,255,0.22)",
                            color: "#ffffff",
                            fontWeight: 700,
                          }}
                        />
                      )}
                    </Box>

                    <Typography variant="body2" sx={{ opacity: 0.92, mb: 2 }}>
                      {aiSummary?.insights?.[0]?.detail ??
                        "Lynxus AI continuously monitors overdue risks, task priorities, and project balance."}
                    </Typography>

                    <Button
                      component={Link}
                      href={PROTECTED_ROUTES.AI}
                      variant="contained"
                      size="small"
                      sx={{
                        bgcolor: "#ffffff",
                        color: "#4f46e5",
                        "&:hover": { bgcolor: "#eef2ff" },
                      }}
                    >
                      Explore Full AI Insights
                    </Button>
                  </CardContent>
                </Card>

                {/* Urgent Tasks */}
                <Card elevation={0}>
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                      <Typography variant="h6" fontWeight={700}>
                        Priority Queue
                      </Typography>
                      <Button
                        component={Link}
                        href={PROTECTED_ROUTES.TASKS}
                        size="small"
                        endIcon={<ArrowForwardIcon />}
                      >
                        Board
                      </Button>
                    </Box>

                    {urgentTasks.length === 0 ? (
                      <Typography variant="body2" color="text.secondary" py={2}>
                        No pending tasks. You are all caught up!
                      </Typography>
                    ) : (
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
                        {urgentTasks.map((t) => (
                          <Box
                            key={t.id}
                            sx={{
                              p: 1.5,
                              borderRadius: 2,
                              border: "1px solid #e2e8f0",
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: 1.5,
                            }}
                          >
                            <Box sx={{ minWidth: 0 }}>
                              <Typography variant="body2" fontWeight={600} noWrap>
                                {t.title}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {t.projectName} · {t.due_date ? `Due ${formatDate(t.due_date)}` : "No due date"}
                              </Typography>
                            </Box>
                            <Box sx={{ display: "flex", gap: 0.75, flexShrink: 0 }}>
                              <StatusChip status={t.status} />
                              <PriorityChip priority={t.priority} />
                            </Box>
                          </Box>
                        ))}
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Box>
            </Grid>
          </Grid>
        </>
      )}
    </Container>
  );
}
