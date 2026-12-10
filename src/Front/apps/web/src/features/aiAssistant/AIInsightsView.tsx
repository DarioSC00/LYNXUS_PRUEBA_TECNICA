"use client";

import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  FormControl,
  Grid,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import SendIcon from "@mui/icons-material/Send";
import { toast } from "react-toastify";
import { useServices } from "@/core/di/ServiceProvider";
import { useAuth } from "@/providers/AuthProvider";
import type { AIAssistantResponse, AITaskSuggestion } from "@/domain/types";
import { extractErrorMessage } from "@/domain/formatters";
import { PROTECTED_ROUTES } from "@/routes/appPrivateRoutes";
import { PageHeader } from "@/shared/components/PageHeader";
import { PriorityChip } from "@/shared/components/PriorityChip";
import { useWorkspaceSnapshot } from "@/shared/hooks/useWorkspaceSnapshot";

export function AIInsightsView() {
  const { ai, tasks: taskRepo } = useServices();
  const { user } = useAuth();
  const { snapshot, loadSnapshot } = useWorkspaceSnapshot();

  const [analysis, setAnalysis] = useState<AIAssistantResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedProjectId, setSelectedProjectId] = useState<number | "">("");
  const [customGoal, setCustomGoal] = useState("");
  const [generating, setGenerating] = useState(false);
  const [suggestedTasks, setSuggestedTasks] = useState<AITaskSuggestion[]>([]);
  const [addingIdx, setAddingIdx] = useState<number | null>(null);

  const [chatPrompt, setChatPrompt] = useState("");
  const [chatReply, setChatReply] = useState<string | null>(null);
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const snap = await loadSnapshot();
        if (!active) return;
        if (snap.projects.length > 0) {
          setSelectedProjectId(snap.projects[0].id);
        }
        const res = await ai.ask({
          mode: "analyze",
          workspace: snap,
        });
        if (active) {
          setAnalysis(res);
          setChatReply(res.reply);
        }
      } catch {
        // graceful fallback
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [ai, loadSnapshot]);

  const handleGenerateTasks = async () => {
    if (!snapshot || selectedProjectId === "") return;
    const project = snapshot.projects.find((p) => p.id === Number(selectedProjectId));
    if (!project) return;

    setGenerating(true);
    try {
      const res = await ai.ask({
        mode: "suggest-tasks",
        projectId: project.id,
        projectName: project.name,
        projectDescription: customGoal.trim() || project.description || "",
        workspace: snapshot,
      });
      setSuggestedTasks(res.suggestedTasks ?? []);
    } catch {
      toast.error("Failed to generate AI tasks.");
    } finally {
      setGenerating(false);
    }
  };

  const handleAddSuggestedTask = async (task: AITaskSuggestion, index: number) => {
    if (selectedProjectId === "") return;
    setAddingIdx(index);
    try {
      await taskRepo.create(Number(selectedProjectId), {
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: task.status,
      });
      setSuggestedTasks((prev) => prev.filter((_, i) => i !== index));
      toast.success(`Created task "${task.title}"`);
      await loadSnapshot();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Could not add task."));
    } finally {
      setAddingIdx(null);
    }
  };

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatPrompt.trim() || !snapshot) return;
    setChatLoading(true);
    try {
      const res = await ai.ask({
        mode: "chat",
        prompt: chatPrompt.trim(),
        workspace: { ...snapshot, userName: user?.name ?? user?.email ?? "User" },
      });
      setChatReply(res.reply);
      if (res.insights) {
        setAnalysis((prev) => (prev ? { ...prev, insights: res.insights } : res));
      }
      setChatPrompt("");
    } catch {
      toast.error("Could not query Lynxus AI.");
    } finally {
      setChatLoading(false);
    }
  };

  const healthScore = analysis?.healthScore ?? 85;

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <PageHeader
        title="Lynxus AI Insights & Copilot"
        subtitle="Intelligent workspace diagnostics, app guidance, and 1-click task planning"
        breadcrumbs={[
          { label: "Dashboard", href: PROTECTED_ROUTES.DASHBOARD },
          { label: "Lynxus AI" },
        ]}
      />

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {/* Left: Health Score & Risk Radar */}
          <Grid size={{ xs: 12, lg: 5 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <Card elevation={0}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
                    <Typography variant="h6" fontWeight={700}>
                      Workspace Health Score
                    </Typography>
                    <Chip
                      label={analysis?.provider === "llm" ? "External LLM" : "Smart Local Engine"}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  </Box>

                  <Box sx={{ display: "flex", alignItems: "baseline", gap: 1, mb: 1 }}>
                    <Typography variant="h3" fontWeight={800} color="primary.main">
                      {healthScore}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      / 100
                    </Typography>
                  </Box>

                  <LinearProgress
                    variant="determinate"
                    value={healthScore}
                    sx={{ height: 10, borderRadius: 5, mb: 2 }}
                  />

                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
                    {(analysis?.insights ?? []).map((ins) => (
                      <Paper
                        key={ins.id}
                        elevation={0}
                        sx={{
                          p: 1.75,
                          bgcolor:
                            ins.severity === "critical"
                              ? "#fef2f2"
                              : ins.severity === "warning"
                              ? "#fffbeb"
                              : ins.severity === "success"
                              ? "#ecfdf5"
                              : "#eff6ff",
                          border: "1px solid",
                          borderColor:
                            ins.severity === "critical"
                              ? "#fecaca"
                              : ins.severity === "warning"
                              ? "#fde68a"
                              : ins.severity === "success"
                              ? "#a7f3d0"
                              : "#bfdbfe",
                        }}
                      >
                        <Typography variant="subtitle2" fontWeight={700}>
                          {ins.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {ins.detail}
                        </Typography>
                      </Paper>
                    ))}
                  </Box>
                </CardContent>
              </Card>

              {/* Ask AI Box */}
              <Card elevation={0}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight={700} sx={{ mb: 1.5 }}>
                    Ask About the App or Workspace
                  </Typography>

                  <Box component="form" onSubmit={handleAsk} sx={{ display: "flex", gap: 1, mb: 2 }}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="e.g. How does Lynxus Task work? / What is overdue?"
                      value={chatPrompt}
                      onChange={(e) => setChatPrompt(e.target.value)}
                      disabled={chatLoading}
                    />
                    <Button type="submit" variant="contained" disabled={chatLoading || !chatPrompt.trim()}>
                      {chatLoading ? <CircularProgress size={18} color="inherit" /> : <SendIcon fontSize="small" />}
                    </Button>
                  </Box>

                  {chatReply && (
                    <Paper elevation={0} sx={{ p: 2, bgcolor: "#f8fafc", border: "1px solid #e2e8f0" }}>
                      <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>
                        {chatReply}
                      </Typography>
                    </Paper>
                  )}
                </CardContent>
              </Card>
            </Box>
          </Grid>

          {/* Right: 1-Click AI Task Breakdown Generator */}
          <Grid size={{ xs: 12, lg: 7 }}>
            <Card elevation={0} sx={{ height: "100%" }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                  <AutoAwesomeIcon color="primary" />
                  <Typography variant="h6" fontWeight={700}>
                    AI Task Breakdown Generator
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                  Select a project and optionally describe a sprint goal. Lynxus AI will propose structured tasks you can add directly to the project.
                </Typography>

                <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mb: 3 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Target Project</InputLabel>
                    <Select
                      value={selectedProjectId}
                      label="Target Project"
                      onChange={(e) => setSelectedProjectId(e.target.value as number | "")}
                    >
                      {(snapshot?.projects ?? []).map((p) => (
                        <MenuItem key={p.id} value={p.id}>
                          {p.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <TextField
                    fullWidth
                    size="small"
                    label="Focus area or goal (optional)"
                    placeholder="e.g. Build REST API authentication and unit tests, or Launch marketing landing page"
                    value={customGoal}
                    onChange={(e) => setCustomGoal(e.target.value)}
                  />

                  <Box>
                    <Button
                      variant="contained"
                      startIcon={
                        generating ? <CircularProgress size={16} color="inherit" /> : <AutoAwesomeIcon />
                      }
                      disabled={selectedProjectId === "" || generating}
                      onClick={handleGenerateTasks}
                    >
                      {generating ? "Generating Plan..." : "Generate Task Plan"}
                    </Button>
                  </Box>
                </Box>

                {suggestedTasks.length > 0 && (
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                    <Typography variant="subtitle2" fontWeight={700}>
                      Proposed Tasks ({suggestedTasks.length})
                    </Typography>
                    {suggestedTasks.map((t, idx) => (
                      <Paper
                        key={`${t.title}-${idx}`}
                        elevation={0}
                        sx={{
                          p: 2,
                          border: "1px solid #e2e8f0",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 2,
                        }}
                      >
                        <Box>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                            <Typography variant="subtitle2" fontWeight={700}>
                              {t.title}
                            </Typography>
                            <PriorityChip priority={t.priority} />
                          </Box>
                          <Typography variant="body2" color="text.secondary">
                            {t.description}
                          </Typography>
                        </Box>

                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={addingIdx === idx ? <CircularProgress size={14} /> : <AddIcon />}
                          disabled={addingIdx !== null}
                          onClick={() => handleAddSuggestedTask(t, idx)}
                          sx={{ flexShrink: 0 }}
                        >
                          Add
                        </Button>
                      </Paper>
                    ))}
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Container>
  );
}
