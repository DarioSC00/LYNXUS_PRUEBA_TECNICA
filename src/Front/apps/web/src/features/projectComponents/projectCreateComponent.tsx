"use client";

import React, { useEffect, useState } from "react";
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { toast } from "react-toastify";
import { useServices } from "@/core/di/ServiceProvider";
import type { CreateProjectInput, User } from "@/domain/types";
import { extractErrorMessage } from "@/domain/formatters";

interface ProjectCreateProps {
  defaultOpen?: boolean;
  onCreated?: () => void;
}

export default function ProjectCreateComponent({
  defaultOpen = false,
  onCreated,
}: ProjectCreateProps) {
  const { projects, users: userRepo } = useServices();

  const [open, setOpen] = useState(defaultOpen);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<CreateProjectInput>({
    name: "",
    description: "",
  });
  const [selectedMembers, setSelectedMembers] = useState<User[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoadingUsers(true);
    userRepo
      .list({ page: 1, pageSize: 100 })
      .then((res) => {
        if (active) setUsers(res.items);
      })
      .catch((err) => {
        if (active) toast.error(extractErrorMessage(err, "Could not load users."));
      })
      .finally(() => {
        if (active) setLoadingUsers(false);
      });

    return () => {
      active = false;
    };
  }, [open, userRepo]);

  const resetAndClose = () => {
    setFormData({ name: "", description: "" });
    setSelectedMembers([]);
    setOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = formData.name.trim();
    if (trimmedName.length < 3) {
      toast.error("Project name must be at least 3 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await projects.create({
        name: trimmedName,
        description: formData.description?.trim() || undefined,
      });

      if (selectedMembers.length > 0 && created?.id) {
        await Promise.allSettled(
          selectedMembers.map((member) => projects.addMember(created.id, member.id))
        );
      }

      toast.success("Project created successfully!");
      resetAndClose();
      onCreated?.();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Could not create project."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
        New Project
      </Button>

      <Dialog open={open} onClose={resetAndClose} maxWidth="sm" fullWidth>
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
          <AddIcon />
          Create New Project
        </DialogTitle>

        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ pt: 3, pb: 2 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
              <TextField
                label="Project Name"
                fullWidth
                required
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="e.g. Customer Portal v2"
                disabled={submitting}
              />

              <TextField
                label="Description"
                fullWidth
                multiline
                rows={4}
                value={formData.description ?? ""}
                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                inputProps={{ maxLength: 300 }}
                helperText={`${(formData.description ?? "").length}/300`}
                placeholder="Describe goals, key deliverables, and scope..."
                disabled={submitting}
              />

              <Autocomplete
                multiple
                options={users}
                getOptionLabel={(option) => `${option.name || "User"} (${option.email})`}
                value={selectedMembers}
                onChange={(_, val) => setSelectedMembers(val)}
                loading={loadingUsers}
                disabled={submitting}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Initial Team Members (optional)"
                    placeholder="Select team members..."
                  />
                )}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      label={option.name || option.email}
                      size="small"
                      {...getTagProps({ index })}
                      key={option.id}
                    />
                  ))
                }
              />

              <Box
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: "#eef2ff",
                  border: "1px solid #c7d2fe",
                }}
              >
                <Typography variant="caption" fontWeight={700} color="primary.dark" display="block">
                  TIP: AI TASK BREAKDOWN
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Once created, open the project detail modal to generate AI-suggested tasks automatically.
                </Typography>
              </Box>
            </Box>
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
            <Button onClick={resetAndClose} disabled={submitting} variant="outlined">
              Cancel
            </Button>
            <Button type="submit" disabled={submitting} variant="contained">
              {submitting ? (
                <>
                  <CircularProgress size={18} sx={{ mr: 1, color: "white" }} />
                  Creating...
                </>
              ) : (
                "Create Project"
              )}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}
