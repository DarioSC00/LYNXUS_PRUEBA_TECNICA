"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Typography,
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import GroupAddIcon from "@mui/icons-material/GroupAdd";
import PersonIcon from "@mui/icons-material/Person";
import { toast } from "react-toastify";
import { useServices } from "@/core/di/ServiceProvider";
import { useAuth } from "@/providers/AuthProvider";
import type { AITaskSuggestion, Comment, ProjectDetail as ProjectDetailType } from "@/domain/types";
import { extractErrorMessage, getInitials } from "@/domain/formatters";
import { CommentSection } from "@/shared/components/CommentSection";
import AddMembersModal from "./addMembersModal";

interface ProjectDetailProps {
  projectId: number | null;
  open: boolean;
  onClose: () => void;
  onUpdate?: () => void;
}

export default function ProjectDetail({
  projectId,
  open,
  onClose,
  onUpdate,
}: ProjectDetailProps) {
  const { projects, tasks: taskRepo, ai } = useServices();
  const { user } = useAuth();

  const [data, setData] = useState<ProjectDetailType | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [membersModalOpen, setMembersModalOpen] = useState(false);

  // AI Project Assistant state
  const [aiLoading, setAiLoading] = useState(false);
  const [aiBrief, setAiBrief] = useState<string | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<AITaskSuggestion[]>([]);
  const [creatingSuggestedIdx, setCreatingSuggestedIdx] = useState<number | null>(null);

  const loadProject = useCallback(async () => {
    if (!open || projectId == null) return;
    setLoading(true);
    try {
      const res = await projects.getById(projectId);
      setData(res);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Could not load project details."));
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [open, projectId, projects]);

  const loadComments = useCallback(async () => {
    if (!open || projectId == null) return;
    setCommentsLoading(true);
    try {
      const res = await projects.getComments(projectId);
      setComments(res);
    } catch {
      setComments([]);
    } finally {
      setCommentsLoading(false);
    }
  }, [open, projectId, projects]);

  useEffect(() => {
    if (!open || projectId == null) {
      setData(null);
      setComments([]);
      setAiBrief(null);
      setAiSuggestions([]);
      return;
    }
    loadProject();
    loadComments();
  }, [open, projectId, loadProject, loadComments]);

  const handleGenerateAIPlan = async () => {
    if (!data || aiLoading) return;
    setAiLoading(true);
    try {
      const response = await ai.ask({
        mode: "suggest-tasks",
        projectId: data.id,
        projectName: data.name,
        projectDescription: data.description ?? "",
        workspace: {
          userName: user?.name ?? user?.email ?? "User",
          projects: [
            {
              id: data.id,
              name: data.name,
              description: data.description,
              archived: data.archived,
              memberCount: data.members?.length ?? 0,
              tasks: (data.tasks ?? []).map((t) => ({
                id: t.id,
                title: t.title,
                status: t.status,
                priority: t.priority,
                due_date: t.due_date,
              })),
            },
          ],
        },
      });
      setAiBrief(response.reply);
      setAiSuggestions(response.suggestedTasks ?? []);
    } catch {
      toast.error("Could not generate AI suggestions.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddSuggestedTask = async (suggestion: AITaskSuggestion, index: number) => {
    if (!data) return;
    setCreatingSuggestedIdx(index);
    try {
      await taskRepo.create(data.id, {
        title: suggestion.title,
        description: suggestion.description,
        priority: suggestion.priority,
        status: suggestion.status,
      });
      toast.success(`Added task "${suggestion.title}"`);
      setAiSuggestions((prev) => prev.filter((_, idx) => idx !== index));
      await loadProject();
      onUpdate?.();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Could not create suggested task."));
    } finally {
      setCreatingSuggestedIdx(null);
    }
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: { maxHeight: "90vh" } }}
      >
        <DialogTitle
          sx={{
            background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
            color: "white",
            py: 2.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box>
            <Typography variant="h6" fontWeight={700}>
              {data?.name ?? "Project Details"}
            </Typography>
            {data && (
              <Typography variant="caption" sx={{ opacity: 0.85 }}>
                {data.tasks?.length ?? 0} task(s) · {data.members?.length ?? 0} member(s)
              </Typography>
            )}
          </Box>
          <IconButton onClick={onClose} sx={{ color: "white" }} aria-label="Close">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 0 }}>
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
              <CircularProgress />
            </Box>
          ) : !data ? (
            <Box sx={{ textAlign: "center", py: 8 }}>
              <Typography color="text.secondary">Project data unavailable.</Typography>
            </Box>
          ) : (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1.4fr 1fr" },
                minHeight: { md: 560 },
                maxHeight: { md: "76vh" },
              }}
            >
              {/* Left Column */}
              <Box sx={{ p: 3, borderRight: { md: "1px solid #e2e8f0" }, overflowY: "auto" }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2.5, gap: 1, flexWrap: "wrap" }}>
                  <Chip
                    label={data.archived ? "Archived" : "Active"}
                    color={data.archived ? "default" : "success"}
                    size="small"
                  />
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={aiLoading ? <CircularProgress size={14} /> : <AutoAwesomeIcon />}
                    onClick={handleGenerateAIPlan}
                    disabled={aiLoading}
                  >
                    {aiLoading ? "Generating..." : "AI Suggest Tasks"}
                  </Button>
                </Box>

                {/* Description */}
                <Paper elevation={0} sx={{ p: 2.5, mb: 2.5, bgcolor: "#f8fafc", border: "1px solid #e2e8f0" }}>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                    Description
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: "pre-wrap" }}>
                    {data.description || "No description provided."}
                  </Typography>
                </Paper>

                {/* AI Suggestions Panel */}
                {(aiBrief || aiSuggestions.length > 0) && (
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2.5,
                      mb: 2.5,
                      bgcolor: "#eef2ff",
                      border: "1px solid #c7d2fe",
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                      <AutoAwesomeIcon color="primary" fontSize="small" />
                      <Typography variant="subtitle2" fontWeight={700} color="primary.dark">
                        Lynxus AI Task Suggestions
                      </Typography>
                    </Box>

                    {aiSuggestions.length > 0 && (
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mt: 1.5 }}>
                        {aiSuggestions.map((item, idx) => (
                          <Paper
                            key={`${item.title}-${idx}`}
                            elevation={0}
                            sx={{
                              p: 1.5,
                              bgcolor: "#ffffff",
                              border: "1px solid #e2e8f0",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: 1.5,
                            }}
                          >
                            <Box sx={{ minWidth: 0 }}>
                              <Typography variant="body2" fontWeight={600}>
                                {item.title}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" display="block">
                                {item.description}
                              </Typography>
                            </Box>
                            <Button
                              size="small"
                              variant="contained"
                              startIcon={
                                creatingSuggestedIdx === idx ? (
                                  <CircularProgress size={14} color="inherit" />
                                ) : (
                                  <AddIcon />
                                )
                              }
                              disabled={creatingSuggestedIdx !== null}
                              onClick={() => handleAddSuggestedTask(item, idx)}
                              sx={{ flexShrink: 0 }}
                            >
                              Add
                            </Button>
                          </Paper>
                        ))}
                      </Box>
                    )}
                  </Paper>
                )}

                {/* Owner & Members summary */}
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, mb: 2.5 }}>
                  <Paper elevation={0} sx={{ p: 2, bgcolor: "#fffbeb", border: "1px solid #fde68a" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.75 }}>
                      <PersonIcon fontSize="small" sx={{ color: "#b45309" }} />
                      <Typography variant="caption" fontWeight={700} color="#92400e">
                        OWNER
                      </Typography>
                    </Box>
                    <Typography variant="body2" fontWeight={600}>
                      {data.owner?.name || data.owner?.email || (data.owner_id ? `User #${data.owner_id}` : "Unassigned")}
                    </Typography>
                  </Paper>

                  <Paper elevation={0} sx={{ p: 2, bgcolor: "#eef2ff", border: "1px solid #c7d2fe" }}>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.75 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                        <GroupAddIcon fontSize="small" color="primary" />
                        <Typography variant="caption" fontWeight={700} color="primary.dark">
                          TEAM
                        </Typography>
                      </Box>
                      <Button size="small" onClick={() => setMembersModalOpen(true)}>
                        Manage
                      </Button>
                    </Box>
                    <Typography variant="h6" fontWeight={700} color="primary.dark">
                      {data.members?.length ?? 0} member{(data.members?.length ?? 0) !== 1 ? "s" : ""}
                    </Typography>
                  </Paper>
                </Box>

                {/* Member list */}
                <Paper elevation={0} sx={{ p: 2.5, border: "1px solid #e2e8f0" }}>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
                    Project Members ({data.members?.length ?? 0})
                  </Typography>
                  {data.members && data.members.length > 0 ? (
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                      {data.members.map((member) => (
                        <Box
                          key={member.id}
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                            p: 1.25,
                            borderRadius: 2,
                            bgcolor: "#f8fafc",
                          }}
                        >
                          <Avatar sx={{ width: 32, height: 32, bgcolor: "primary.main", fontSize: "0.75rem" }}>
                            {getInitials(member.name, member.email)}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight={600}>
                              {member.name || member.email}
                            </Typography>
                            {member.email && (
                              <Typography variant="caption" color="text.secondary">
                                {member.email}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No additional members yet. Click Manage to invite teammates.
                    </Typography>
                  )}
                </Paper>
              </Box>

              {/* Right Column: Shared CommentSection */}
              <CommentSection
                comments={comments}
                loading={commentsLoading}
                currentUserId={user?.id}
                placeholder="Write a comment about this project..."
                onCreate={async (body) => {
                  await projects.addComment(data.id, { body });
                  toast.success("Comment added!");
                  await loadComments();
                  onUpdate?.();
                }}
                onDelete={async (commentId) => {
                  await projects.deleteComment(commentId);
                  setComments((prev) => prev.filter((c) => c.id !== commentId));
                  toast.success("Comment deleted");
                  onUpdate?.();
                }}
              />
            </Box>
          )}
        </DialogContent>
      </Dialog>

      {projectId !== null && (
        <AddMembersModal
          projectId={projectId}
          open={membersModalOpen}
          onClose={() => setMembersModalOpen(false)}
          onMemberChanged={() => {
            loadProject();
            onUpdate?.();
          }}
        />
      )}
    </>
  );
}
