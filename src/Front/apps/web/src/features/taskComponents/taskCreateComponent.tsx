"use client";

import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import AddTaskIcon from "@mui/icons-material/AddTask";
import { toast } from "react-toastify";
import { useServices } from "@/core/di/ServiceProvider";
import { TASK_PRIORITY_OPTIONS, TASK_STATUS_OPTIONS } from "@/domain/constants";
import { extractErrorMessage } from "@/domain/formatters";
import type { CreateTaskInput, TaskPriority, TaskStatus, User } from "@/domain/types";

interface TaskCreateProps {
  projectId: number;
  defaultOpen?: boolean;
  open?: boolean;
  onClose?: () => void;
  onCreated?: () => void;
}

export default function TaskCreateComponent({
  projectId,
  defaultOpen = false,
  open,
  onClose,
  onCreated,
}: TaskCreateProps) {
  const { tasks: taskRepo, users: userRepo } = useServices();

  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const modalOpen = open !== undefined ? open : internalOpen;

  const [submitting, setSubmitting] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const [formData, setFormData] = useState<CreateTaskInput>({
    title: "",
    description: "",
    status: "todo",
    priority: "medium",
    due_date: null,
    assignee_id: null,
  });

  useEffect(() => {
    if (!modalOpen) return;
    let active = true;
    setLoadingUsers(true);
    userRepo
      .list({ page: 1, pageSize: 100 })
      .then((res) => {
        if (active) setUsers(res.items);
      })
      .catch(() => {
        if (active) setUsers([]);
      })
      .finally(() => {
        if (active) setLoadingUsers(false);
      });

    return () => {
      active = false;
    };
  }, [modalOpen, userRepo]);

  const handleClose = () => {
    setInternalOpen(false);
    onClose?.();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error("Task title is required.");
      return;
    }

    if (formData.due_date) {
      const selected = new Date(formData.due_date);
      selected.setHours(0, 0, 0, 0);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selected < today) {
        toast.error("Due date cannot be in the past.");
        return;
      }
    }

    setSubmitting(true);
    try {
      await taskRepo.create(projectId, {
        title: formData.title.trim(),
        description: formData.description?.trim() || undefined,
        status: formData.status ?? "todo",
        priority: formData.priority ?? "medium",
        due_date: formData.due_date ? `${formData.due_date}T23:59:59` : null,
        assignee_id: formData.assignee_id ?? null,
      });

      toast.success("Task created successfully!");
      setFormData({
        title: "",
        description: "",
        status: "todo",
        priority: "medium",
        due_date: null,
        assignee_id: null,
      });
      onCreated?.();
      handleClose();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Could not create task."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={modalOpen} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
          color: "white",
          fontWeight: 700,
          py: 2.5,
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <AddTaskIcon />
        Create New Task
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent sx={{ pt: 3, pb: 2 }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.25 }}>
            <TextField
              label="Task Title"
              fullWidth
              required
              value={formData.title}
              onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="e.g. Implement OAuth login flow"
              disabled={submitting}
            />

            <TextField
              label="Description"
              fullWidth
              multiline
              rows={3}
              value={formData.description ?? ""}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              inputProps={{ maxLength: 300 }}
              helperText={`${(formData.description ?? "").length}/300`}
              placeholder="Requirements, context, or acceptance criteria..."
              disabled={submitting}
            />

            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={formData.status ?? "todo"}
                  label="Status"
                  disabled={submitting}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, status: e.target.value as TaskStatus }))
                  }
                >
                  {TASK_STATUS_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth size="small">
                <InputLabel>Priority</InputLabel>
                <Select
                  value={formData.priority ?? "medium"}
                  label="Priority"
                  disabled={submitting}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, priority: e.target.value as TaskPriority }))
                  }
                >
                  {TASK_PRIORITY_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
              <FormControl fullWidth size="small" disabled={loadingUsers || submitting}>
                <InputLabel>Assignee</InputLabel>
                <Select
                  value={formData.assignee_id ?? ""}
                  label="Assignee"
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      assignee_id: e.target.value === "" ? null : Number(e.target.value),
                    }))
                  }
                >
                  <MenuItem value="">Unassigned (defaults to you)</MenuItem>
                  {users.map((u) => (
                    <MenuItem key={u.id} value={u.id}>
                      {u.name || u.email}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                label="Due Date"
                type="date"
                size="small"
                fullWidth
                value={formData.due_date ?? ""}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, due_date: e.target.value || null }))
                }
                InputLabelProps={{ shrink: true }}
                disabled={submitting}
              />
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button onClick={handleClose} disabled={submitting} variant="outlined">
            Cancel
          </Button>
          <Button type="submit" disabled={submitting} variant="contained">
            {submitting ? (
              <>
                <CircularProgress size={18} sx={{ mr: 1, color: "white" }} />
                Creating...
              </>
            ) : (
              "Create Task"
            )}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
