"use client";

import React, { useEffect, useState } from "react";
import {
  Box,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Paper,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import AssignmentIcon from "@mui/icons-material/Assignment";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import CloseIcon from "@mui/icons-material/Close";
import EmailIcon from "@mui/icons-material/Email";
import FolderIcon from "@mui/icons-material/Folder";
import PersonIcon from "@mui/icons-material/Person";
import { useServices } from "@/core/di/ServiceProvider";
import type { UserDetail as UserDetailType } from "@/domain/types";
import { extractErrorMessage, formatDate } from "@/domain/formatters";
import { StatusChip } from "@/shared/components/StatusChip";
import { PriorityChip } from "@/shared/components/PriorityChip";
import { PaginationBar } from "@/shared/components/PaginationBar";

interface UserDetailProps {
  userId: number | null;
  open: boolean;
  onClose: () => void;
}

export default function UserDetail({ userId, open, onClose }: UserDetailProps) {
  const { users: userRepo } = useServices();

  const [data, setData] = useState<UserDetailType | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [projectsPage, setProjectsPage] = useState(1);
  const [tasksPage, setTasksPage] = useState(1);
  const pageSize = 5;

  useEffect(() => {
    let active = true;
    if (!open || userId == null) {
      setData(null);
      setError(null);
      setProjectsPage(1);
      setTasksPage(1);
      setActiveTab(0);
      return;
    }

    setLoading(true);
    setError(null);
    userRepo
      .getById(userId)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, "Could not load user details."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, userId, userRepo]);

  const userProjects = data?.projects ?? [];
  const userTasks = data?.tasks ?? [];

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ sx: { maxHeight: "90vh" } }}>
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
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <PersonIcon />
          <Typography variant="h6" fontWeight={700}>
            Member Profile
          </Typography>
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
        ) : error ? (
          <Box sx={{ textAlign: "center", py: 8 }}>
            <Typography color="error">{error}</Typography>
          </Box>
        ) : !data ? (
          <Box sx={{ textAlign: "center", py: 8 }}>
            <Typography color="text.secondary">No data available</Typography>
          </Box>
        ) : (
          <Box>
            <Box sx={{ p: 3, bgcolor: "#f8fafc" }}>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
                <Paper elevation={0} sx={{ p: 2, border: "1px solid #e2e8f0" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.75 }}>
                    <PersonIcon fontSize="small" color="primary" />
                    <Typography variant="caption" fontWeight={700} color="primary">
                      FULL NAME
                    </Typography>
                  </Box>
                  <Typography fontWeight={600}>{data.name || "Not specified"}</Typography>
                </Paper>

                <Paper elevation={0} sx={{ p: 2, border: "1px solid #e2e8f0" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.75 }}>
                    <EmailIcon fontSize="small" color="primary" />
                    <Typography variant="caption" fontWeight={700} color="primary">
                      EMAIL
                    </Typography>
                  </Box>
                  <Typography fontWeight={600}>{data.email}</Typography>
                </Paper>

                <Paper elevation={0} sx={{ p: 2, border: "1px solid #e2e8f0" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.75 }}>
                    <CalendarTodayIcon fontSize="small" color="primary" />
                    <Typography variant="caption" fontWeight={700} color="primary">
                      JOINED
                    </Typography>
                  </Box>
                  <Typography fontWeight={600}>{formatDate(data.created_at)}</Typography>
                </Paper>

                <Paper elevation={0} sx={{ p: 2, border: "1px solid #e2e8f0" }}>
                  <Typography variant="caption" fontWeight={700} color="primary" display="block" sx={{ mb: 0.75 }}>
                    STATUS
                  </Typography>
                  <Chip
                    label={data.is_active !== false ? "Active" : "Inactive"}
                    color={data.is_active !== false ? "success" : "default"}
                    size="small"
                  />
                </Paper>
              </Box>
            </Box>

            <Divider />

            <Tabs
              value={activeTab}
              onChange={(_, val) => setActiveTab(val)}
              sx={{ px: 3, borderBottom: 1, borderColor: "divider" }}
            >
              <Tab icon={<FolderIcon />} iconPosition="start" label={`Projects (${userProjects.length})`} />
              <Tab icon={<AssignmentIcon />} iconPosition="start" label={`Tasks (${userTasks.length})`} />
            </Tabs>

            {activeTab === 0 && (
              <Box sx={{ p: 3 }}>
                {userProjects.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" textAlign="center" py={4}>
                    No projects assigned to this user.
                  </Typography>
                ) : (
                  <>
                    <List disablePadding>
                      {userProjects
                        .slice((projectsPage - 1) * pageSize, projectsPage * pageSize)
                        .map((p) => (
                          <ListItem
                            key={p.id}
                            sx={{ mb: 1, border: "1px solid #e2e8f0", borderRadius: 2 }}
                          >
                            <ListItemText
                              primary={
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                  <Typography fontWeight={600}>{p.name}</Typography>
                                  {p.role && (
                                    <Chip
                                      label={p.role === "owner" ? "Owner" : "Member"}
                                      size="small"
                                      color={p.role === "owner" ? "primary" : "default"}
                                    />
                                  )}
                                </Box>
                              }
                              secondary={p.description || "No description"}
                            />
                          </ListItem>
                        ))}
                    </List>
                    <PaginationBar
                      currentPage={projectsPage}
                      totalItems={userProjects.length}
                      pageSize={pageSize}
                      onPageChange={setProjectsPage}
                    />
                  </>
                )}
              </Box>
            )}

            {activeTab === 1 && (
              <Box sx={{ p: 3 }}>
                {userTasks.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" textAlign="center" py={4}>
                    No tasks assigned to this user.
                  </Typography>
                ) : (
                  <>
                    <List disablePadding>
                      {userTasks
                        .slice((tasksPage - 1) * pageSize, tasksPage * pageSize)
                        .map((t) => (
                          <ListItem
                            key={t.id}
                            sx={{
                              mb: 1,
                              border: "1px solid #e2e8f0",
                              borderRadius: 2,
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: 1.5,
                            }}
                          >
                            <Box>
                              <Typography fontWeight={600}>{t.title}</Typography>
                              {t.due_date && (
                                <Typography variant="caption" color="text.secondary">
                                  Due: {formatDate(t.due_date)}
                                </Typography>
                              )}
                            </Box>
                            <Box sx={{ display: "flex", gap: 1 }}>
                              <StatusChip status={t.status} />
                              <PriorityChip priority={t.priority} />
                            </Box>
                          </ListItem>
                        ))}
                    </List>
                    <PaginationBar
                      currentPage={tasksPage}
                      totalItems={userTasks.length}
                      pageSize={pageSize}
                      onPageChange={setTasksPage}
                    />
                  </>
                )}
              </Box>
            )}
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}
