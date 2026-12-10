"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PersonIcon from "@mui/icons-material/Person";
import SaveIcon from "@mui/icons-material/Save";
import { toast } from "react-toastify";
import { useServices } from "@/core/di/ServiceProvider";
import { useAuth } from "@/providers/AuthProvider";
import { TASK_PRIORITY_OPTIONS, TASK_STATUS_OPTIONS } from "@/domain/constants";
import { extractErrorMessage, formatDate } from "@/domain/formatters";
import type { Comment, Task, TaskPriority, TaskStatus, User } from "@/domain/types";
import { CommentSection } from "@/shared/components/CommentSection";
import ConfirmDialog from "@/features/universalComponents/confirmUniversalComponent/ConfirmDialog";

interface TaskDetailProps {
  taskId: number;
  open: boolean;
  onClose: () => void;
  onUpdate?: () => void;
}

export default function TaskDetail({ taskId, open, onClose, onUpdate }: TaskDetailProps) {
  const { tasks: taskRepo, comments: commentRepo, users: userRepo } = useServices();
  const { user } = useAuth();

  const [task, setTask] = useState<Task | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);
  const [commentsLoading, setCommentsLoading] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>("todo");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [assigneeId, setAssigneeId] = useState<number | "">("");
  const [saving, setSaving] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const loadData = useCallback(async () => {
    if (!open || !taskId) return;
    setLoading(true);
    setCommentsLoading(true);
    try {
      const [taskData, usersPage, commentList] = await Promise.all([
        taskRepo.getById(taskId),
        userRepo.list({ page: 1, pageSize: 100 }),
        commentRepo.listByTask(taskId),
      ]);
      setTask(taskData);
      setTitle(taskData.title ?? "");
      setDescription(taskData.description ?? "");
      setStatus(taskData.status);
      setPriority(taskData.priority);
      setAssigneeId(taskData.assignee_id ?? "");
      setUsers(usersPage.items);
      setComments(commentList);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Could not load task details."));
      setTask(null);
    } finally {
      setLoading(false);
      setCommentsLoading(false);
    }
  }, [commentRepo, open, taskId, taskRepo, userRepo]);

  useEffect(() => {
    if (open) loadData();
  }, [open, loadData]);

  const hasChanges =
    task !== null &&
    (title.trim() !== task.title ||
      description !== (task.description ?? "") ||
      status !== task.status ||
      priority !== task.priority ||
      (assigneeId === "" ? null : assigneeId) !== (task.assignee_id ?? null));

  const handleSave = async () => {
    if (!task || !title.trim()) return;
    setSaving(true);
    try {
      const updated = await taskRepo.update(task.id, {
        title: title.trim(),
        description: description.trim() || undefined,
        status,
        priority,
        assignee_id: assigneeId === "" ? null : Number(assigneeId),
      });
      setTask(updated);
      toast.success("Task updated!");
      onUpdate?.();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Could not update task."));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!task) return;
    try {
      await taskRepo.remove(task.id);
      toast.success("Task deleted");
      onUpdate?.();
      onClose();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Could not delete task."));
    }
  };

  const assigneeUser = users.find((u) => u.id === task?.assignee_id) ?? task?.assignee;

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
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h6" fontWeight={700} noWrap>
              {task?.title ?? "Task Detail"}
            </Typography>
            {task && (
              <Typography variant="caption" sx={{ opacity: 0.85 }}>
                Task #{task.id} {task.project_id ? `· Project #${task.project_id}` : ""}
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
          ) : !task ? (
            <Box sx={{ textAlign: "center", py: 8 }}>
              <Typography color="text.secondary">Task not found.</Typography>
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
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2.25 }}>
                  <TextField
                    label="Title"
                    fullWidth
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />

                  <TextField
                    label="Description"
                    fullWidth
                    multiline
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Add requirements, context, or acceptance criteria..."
                  />

                  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr 1fr" }, gap: 1.5 }}>
                    <FormControl size="small" fullWidth>
                      <InputLabel>Status</InputLabel>
                      <Select
                        value={status}
                        label="Status"
                        onChange={(e) => setStatus(e.target.value as TaskStatus)}
                      >
                        {TASK_STATUS_OPTIONS.map((opt) => (
                          <MenuItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>

                    <FormControl size="small" fullWidth>
                      <InputLabel>Priority</InputLabel>
                      <Select
                        value={priority}
                        label="Priority"
                        onChange={(e) => setPriority(e.target.value as TaskPriority)}
                      >
                        {TASK_PRIORITY_OPTIONS.map((opt) => (
                          <MenuItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>

                    <FormControl size="small" fullWidth>
                      <InputLabel>Assignee</InputLabel>
                      <Select
                        value={assigneeId}
                        label="Assignee"
                        onChange={(e) =>
                          setAssigneeId(e.target.value === "" ? "" : Number(e.target.value))
                        }
                      >
                        <MenuItem value="">Unassigned</MenuItem>
                        {users.map((u) => (
                          <MenuItem key={u.id} value={u.id}>
                            {u.name || u.email}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>

                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1.5, pt: 0.5 }}>
                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<DeleteOutlineIcon />}
                      onClick={() => setConfirmDeleteOpen(true)}
                    >
                      Delete Task
                    </Button>

                    <Button
                      variant="contained"
                      disabled={saving || !hasChanges || !title.trim()}
                      startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                      onClick={handleSave}
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </Button>
                  </Box>

                  <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, mt: 1 }}>
                    <Paper elevation={0} sx={{ p: 2, bgcolor: "#fffbeb", border: "1px solid #fde68a" }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.5 }}>
                        <PersonIcon fontSize="small" sx={{ color: "#b45309" }} />
                        <Typography variant="caption" fontWeight={700} color="#92400e">
                          ASSIGNED TO
                        </Typography>
                      </Box>
                      <Typography variant="body2" fontWeight={600}>
                        {assigneeUser?.name || assigneeUser?.email || "Unassigned"}
                      </Typography>
                    </Paper>

                    <Paper elevation={0} sx={{ p: 2, bgcolor: "#eff6ff", border: "1px solid #bfdbfe" }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.5 }}>
                        <CalendarTodayIcon fontSize="small" sx={{ color: "#1d4ed8" }} />
                        <Typography variant="caption" fontWeight={700} color="#1e40af">
                          DUE DATE
                        </Typography>
                      </Box>
                      <Typography variant="body2" fontWeight={600}>
                        {formatDate(task.due_date)}
                      </Typography>
                    </Paper>
                  </Box>
                </Box>
              </Box>

              {/* Right Column: Shared CommentSection */}
              <CommentSection
                comments={comments}
                loading={commentsLoading}
                currentUserId={user?.id}
                placeholder="Add a comment on this task..."
                onCreate={async (body) => {
                  await commentRepo.createForTask(task.id, { body });
                  toast.success("Comment added!");
                  const updated = await commentRepo.listByTask(task.id);
                  setComments(updated);
                }}
                onDelete={async (commentId) => {
                  await commentRepo.deleteTaskComment(commentId);
                  setComments((prev) => prev.filter((c) => c.id !== commentId));
                  toast.success("Comment deleted");
                }}
              />
            </Box>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDeleteTask}
        title="Delete Task"
        message="Are you sure you want to permanently delete this task?"
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </>
  );
}
