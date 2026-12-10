"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Box,
  Chip,
  CircularProgress,
  Drawer,
  IconButton,
  Paper,
  TextField,
  Typography,
  Button,
  Divider,
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import RefreshIcon from "@mui/icons-material/Refresh";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { useServices } from "@/core/di/ServiceProvider";
import type { AIChatMessage, AIInsight } from "@/domain/types";
import { useWorkspaceSnapshot } from "@/shared/hooks/useWorkspaceSnapshot";

interface AICopilotDrawerProps {
  open: boolean;
  onClose: () => void;
}

const QUICK_PROMPTS = [
  "How does Lynxus Task work?",
  "Analyze my workload & risks",
  "What are my overdue or high-priority tasks?",
  "Suggest tasks for my active project",
];

function renderFormattedText(text: string) {
  return text.split("\n").map((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) return <Box key={idx} sx={{ height: 6 }} />;

    if (trimmed.startsWith("### ")) {
      return (
        <Typography key={idx} variant="subtitle2" sx={{ fontWeight: 700, mt: 0.75, mb: 0.5 }}>
          {trimmed.replace("### ", "")}
        </Typography>
      );
    }

    const parts = trimmed.split(/(\*\*[^*]+\*\*)/g);
    return (
      <Typography key={idx} variant="body2" sx={{ lineHeight: 1.55, mb: 0.35 }}>
        {parts.map((part, pIdx) =>
          part.startsWith("**") && part.endsWith("**") ? (
            <strong key={pIdx}>{part.slice(2, -2)}</strong>
          ) : (
            <React.Fragment key={pIdx}>{part}</React.Fragment>
          )
        )}
      </Typography>
    );
  });
}

function InsightBanner({ insight }: { insight: AIInsight }) {
  const icon =
    insight.severity === "critical" || insight.severity === "warning" ? (
      <WarningAmberIcon fontSize="small" />
    ) : insight.severity === "success" ? (
      <CheckCircleOutlineIcon fontSize="small" />
    ) : (
      <InfoOutlinedIcon fontSize="small" />
    );

  const colors =
    insight.severity === "critical"
      ? { bg: "#fef2f2", border: "#fecaca", text: "#991b1b" }
      : insight.severity === "warning"
      ? { bg: "#fffbeb", border: "#fde68a", text: "#92400e" }
      : insight.severity === "success"
      ? { bg: "#ecfdf5", border: "#a7f3d0", text: "#065f46" }
      : { bg: "#eff6ff", border: "#bfdbfe", text: "#1e40af" };

  return (
    <Box
      sx={{
        p: 1.25,
        borderRadius: 2,
        bgcolor: colors.bg,
        border: `1px solid ${colors.border}`,
        color: colors.text,
        display: "flex",
        gap: 1,
        alignItems: "flex-start",
      }}
    >
      <Box sx={{ mt: 0.2 }}>{icon}</Box>
      <Box>
        <Typography variant="caption" fontWeight={700} display="block">
          {insight.title}
        </Typography>
        <Typography variant="caption" sx={{ opacity: 0.9 }}>
          {insight.detail}
        </Typography>
      </Box>
    </Box>
  );
}

export function AICopilotDrawer({ open, onClose }: AICopilotDrawerProps) {
  const { ai } = useServices();
  const { snapshot, loadingSnapshot, loadSnapshot } = useWorkspaceSnapshot();

  const [messages, setMessages] = useState<AIChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! I'm **Lynxus AI Copilot**. Ask me anything about how the app works, or let me analyze your live projects, deadlines, and priorities.",
      timestamp: new Date().toISOString(),
      followUpPrompts: QUICK_PROMPTS.slice(0, 3),
    },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [healthScore, setHealthScore] = useState<number | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open && !snapshot) {
      loadSnapshot().catch(() => {});
    }
  }, [open, snapshot, loadSnapshot]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  const sendMessage = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || thinking) return;

    const userMsg: AIChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setThinking(true);

    try {
      const liveSnapshot = snapshot ?? (await loadSnapshot());
      const response = await ai.ask({
        mode: "chat",
        prompt: trimmed,
        workspace: liveSnapshot,
      });

      if (typeof response.healthScore === "number") {
        setHealthScore(response.healthScore);
      }

      const aiMsg: AIChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: response.reply,
        timestamp: new Date().toISOString(),
        provider: response.provider,
        insights: response.insights,
        suggestedTasks: response.suggestedTasks,
        followUpPrompts: response.followUpPrompts,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content: "Sorry, I couldn't analyze the workspace right now. Please try again.",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setThinking(false);
    }
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: "100vw", sm: 440 },
          display: "flex",
          flexDirection: "column",
          bgcolor: "#f8fafc",
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: 2.5,
          background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
          color: "white",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: 2,
              bgcolor: "rgba(255,255,255,0.18)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <AutoAwesomeIcon />
          </Box>
          <Box>
            <Typography variant="subtitle1" fontWeight={700} lineHeight={1.2}>
              Lynxus AI Copilot
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.85 }}>
              {loadingSnapshot
                ? "Syncing workspace..."
                : `${snapshot?.projects.length ?? 0} projects synced`}
              {healthScore !== null ? ` · Health ${healthScore}/100` : ""}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <IconButton
            size="small"
            onClick={() => loadSnapshot().catch(() => {})}
            sx={{ color: "white" }}
            title="Refresh workspace context"
          >
            <RefreshIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={onClose} sx={{ color: "white" }} aria-label="Close AI Copilot">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      {/* Quick Prompts */}
      <Box sx={{ px: 2, py: 1.5, bgcolor: "#ffffff", borderBottom: "1px solid #e2e8f0" }}>
        <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ display: "block", mb: 1 }}>
          QUICK ACTIONS
        </Typography>
        <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap" }}>
          {QUICK_PROMPTS.map((q) => (
            <Chip
              key={q}
              label={q}
              size="small"
              onClick={() => sendMessage(q)}
              sx={{
                bgcolor: "rgba(99, 102, 241, 0.08)",
                color: "primary.dark",
                fontWeight: 600,
                cursor: "pointer",
                "&:hover": { bgcolor: "rgba(99, 102, 241, 0.16)" },
              }}
            />
          ))}
        </Box>
      </Box>

      {/* Messages */}
      <Box sx={{ flex: 1, overflowY: "auto", p: 2, display: "flex", flexDirection: "column", gap: 2 }}>
        {messages.map((msg) => (
          <Box
            key={msg.id}
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: msg.role === "user" ? "flex-end" : "flex-start",
            }}
          >
            <Paper
              elevation={0}
              sx={{
                p: 2,
                maxWidth: "90%",
                borderRadius: 2.5,
                bgcolor: msg.role === "user" ? "primary.main" : "#ffffff",
                color: msg.role === "user" ? "#ffffff" : "text.primary",
                border: msg.role === "user" ? "none" : "1px solid #e2e8f0",
              }}
            >
              {msg.role === "user" ? (
                <Typography variant="body2">{msg.content}</Typography>
              ) : (
                <Box>
                  {renderFormattedText(msg.content)}

                  {msg.insights && msg.insights.length > 0 && (
                    <Box sx={{ mt: 1.5, display: "flex", flexDirection: "column", gap: 1 }}>
                      {msg.insights.slice(0, 3).map((ins) => (
                        <InsightBanner key={ins.id} insight={ins} />
                      ))}
                    </Box>
                  )}

                  {msg.suggestedTasks && msg.suggestedTasks.length > 0 && (
                    <Box sx={{ mt: 1.5 }}>
                      <Divider sx={{ mb: 1 }} />
                      <Typography variant="caption" fontWeight={700} color="primary.main">
                        SUGGESTED TASKS
                      </Typography>
                      <Box sx={{ mt: 0.75, display: "flex", flexDirection: "column", gap: 0.75 }}>
                        {msg.suggestedTasks.map((t, i) => (
                          <Box
                            key={i}
                            sx={{
                              p: 1,
                              borderRadius: 1.5,
                              bgcolor: "#f8fafc",
                              border: "1px solid #e2e8f0",
                            }}
                          >
                            <Typography variant="caption" fontWeight={700} display="block">
                              • {t.title} ({t.priority})
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {t.description}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  )}
                </Box>
              )}
            </Paper>
          </Box>
        ))}

        {thinking && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, pl: 1 }}>
            <CircularProgress size={16} />
            <Typography variant="caption" color="text.secondary">
              Lynxus AI is analyzing your workspace...
            </Typography>
          </Box>
        )}
        <div ref={endRef} />
      </Box>

      {/* Input */}
      <Box
        component="form"
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        sx={{
          p: 2,
          bgcolor: "#ffffff",
          borderTop: "1px solid #e2e8f0",
          display: "flex",
          gap: 1,
        }}
      >
        <TextField
          fullWidth
          size="small"
          placeholder="Ask about your projects, tasks, or the app..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={thinking}
        />
        <Button
          type="submit"
          variant="contained"
          disabled={!input.trim() || thinking}
          sx={{ minWidth: 46, px: 1.5 }}
          aria-label="Send message"
        >
          <SendIcon fontSize="small" />
        </Button>
      </Box>
    </Drawer>
  );
}
