"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import GroupAddIcon from "@mui/icons-material/GroupAdd";
import SearchIcon from "@mui/icons-material/Search";
import { toast } from "react-toastify";
import { useServices } from "@/core/di/ServiceProvider";
import type { User } from "@/domain/types";
import { extractErrorMessage, getInitials } from "@/domain/formatters";
import ConfirmDialog from "@/features/universalComponents/confirmUniversalComponent/ConfirmDialog";

interface AddMembersModalProps {
  projectId: number;
  open: boolean;
  onClose: () => void;
  onMemberChanged?: () => void;
}

export default function AddMembersModal({
  projectId,
  open,
  onClose,
  onMemberChanged,
}: AddMembersModalProps) {
  const { projects, users: userRepo } = useServices();

  const [projectName, setProjectName] = useState("Project");
  const [users, setUsers] = useState<User[]>([]);
  const [members, setMembers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | "">("");
  const [memberSearch, setMemberSearch] = useState("");
  const [pendingRemoveId, setPendingRemoveId] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    if (!open || !projectId) return;
    setLoading(true);
    try {
      const [projectDetail, usersPage, currentMembers] = await Promise.all([
        projects.getById(projectId),
        userRepo.list({ page: 1, pageSize: 100 }),
        projects.getMembers(projectId),
      ]);
      setProjectName(projectDetail.name || "Project");
      setUsers(usersPage.items);
      setMembers(currentMembers);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Could not load member data."));
    } finally {
      setLoading(false);
    }
  }, [open, projectId, projects, userRepo]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const availableUsers = useMemo(() => {
    const memberIds = new Set(members.map((m) => m.id));
    return users.filter((u) => !memberIds.has(u.id));
  }, [members, users]);

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.name?.toLowerCase().includes(q) ||
        m.email?.toLowerCase().includes(q)
    );
  }, [members, memberSearch]);

  const handleAddMember = async () => {
    if (selectedUserId === "") return;
    setSubmitting(true);
    try {
      const added = await projects.addMember(projectId, Number(selectedUserId));
      setMembers((prev) => [...prev, added]);
      setSelectedUserId("");
      toast.success("Team member added!");
      onMemberChanged?.();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Could not add member."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmRemove = async () => {
    if (pendingRemoveId === null) return;
    const targetId = pendingRemoveId;
    setPendingRemoveId(null);
    setSubmitting(true);
    try {
      await projects.removeMember(projectId, targetId);
      setMembers((prev) => prev.filter((m) => m.id !== targetId));
      toast.success("Team member removed");
      onMemberChanged?.();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Could not remove member."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle
          sx={{
            background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
            <GroupAddIcon />
            <Box>
              <Typography variant="h6" fontWeight={700} lineHeight={1.2}>
                Manage Team Members
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.88 }}>
                {projectName} · {members.length} member{members.length !== 1 ? "s" : ""}
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={onClose} sx={{ color: "white" }} aria-label="Close">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 3 }}>
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
              {/* Add Member */}
              <Box>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                  Add Member
                </Typography>
                <Box sx={{ display: "flex", gap: 1.25 }}>
                  <FormControl fullWidth size="small" disabled={submitting}>
                    <InputLabel>Select user</InputLabel>
                    <Select
                      value={selectedUserId}
                      label="Select user"
                      onChange={(e) => setSelectedUserId(e.target.value as number | "")}
                    >
                      {availableUsers.length === 0 ? (
                        <MenuItem value="" disabled>
                          All registered users are already members
                        </MenuItem>
                      ) : (
                        availableUsers.map((u) => (
                          <MenuItem key={u.id} value={u.id}>
                            {u.name || u.email} ({u.email})
                          </MenuItem>
                        ))
                      )}
                    </Select>
                  </FormControl>
                  <Button
                    variant="contained"
                    onClick={handleAddMember}
                    disabled={selectedUserId === "" || submitting}
                    sx={{ whiteSpace: "nowrap" }}
                  >
                    Add
                  </Button>
                </Box>
              </Box>

              {/* Current Members */}
              <Box>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                  Current Members ({members.length})
                </Typography>

                <TextField
                  fullWidth
                  size="small"
                  placeholder="Filter current members..."
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  sx={{ mb: 1.5 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />

                {filteredMembers.length === 0 ? (
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      textAlign: "center",
                      border: "1px dashed #cbd5e1",
                      bgcolor: "#f8fafc",
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      {memberSearch ? "No matching members" : "No members added yet"}
                    </Typography>
                  </Paper>
                ) : (
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1, maxHeight: 280, overflowY: "auto" }}>
                    {filteredMembers.map((member) => (
                      <Paper
                        key={member.id}
                        elevation={0}
                        sx={{
                          p: 1.5,
                          border: "1px solid #e2e8f0",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                          <Avatar sx={{ width: 34, height: 34, bgcolor: "primary.main", fontSize: "0.8rem" }}>
                            {getInitials(member.name, member.email)}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight={600}>
                              {member.name || member.email}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {member.email}
                            </Typography>
                          </Box>
                        </Box>

                        <IconButton
                          size="small"
                          color="error"
                          disabled={submitting}
                          onClick={() => setPendingRemoveId(member.id)}
                          aria-label={`Remove ${member.name || member.email}`}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Paper>
                    ))}
                  </Box>
                )}
              </Box>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button variant="outlined" onClick={onClose}>
            Done
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={pendingRemoveId !== null}
        onClose={() => setPendingRemoveId(null)}
        onConfirm={handleConfirmRemove}
        title="Remove Member"
        message="Are you sure you want to remove this member from the project?"
        confirmText="Remove"
        cancelText="Cancel"
        type="warning"
      />
    </>
  );
}
