"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Avatar,
  Box,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Grid,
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
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import EmailIcon from "@mui/icons-material/Email";
import FolderIcon from "@mui/icons-material/Folder";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import { useServices } from "@/core/di/ServiceProvider";
import { useAuth } from "@/providers/AuthProvider";
import type { UserDetail } from "@/domain/types";
import { extractErrorMessage, formatDate, getInitials } from "@/domain/formatters";
import { PROTECTED_ROUTES } from "@/routes/appPrivateRoutes";
import { PageHeader } from "@/shared/components/PageHeader";
import { StatCard } from "@/shared/components/StatCard";
import { StatusChip } from "@/shared/components/StatusChip";
import { PriorityChip } from "@/shared/components/PriorityChip";
import { toast } from "react-toastify";

export default function ProfilePage() {
  const router = useRouter();
  const { users: userRepo } = useServices();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<UserDetail | null>(null);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    userRepo
      .getById(user.id)
      .then((res) => {
        if (active) setUserData(res);
      })
      .catch((err) => {
        if (active) toast.error(extractErrorMessage(err, "Could not load profile."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id, userRepo]);

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 6, display: "flex", justifyContent: "center" }}>
        <CircularProgress />
      </Container>
    );
  }

  if (!userData) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Paper elevation={0} sx={{ p: 4, textAlign: "center", border: "1px solid #e2e8f0" }}>
          <Typography variant="h6">Could not load profile details.</Typography>
        </Paper>
      </Container>
    );
  }

  const projects = userData.projects ?? [];
  const tasks = userData.tasks ?? [];
  const completedTasks = tasks.filter((t) => t.status === "done").length;
  const pendingTasks = tasks.length - completedTasks;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <PageHeader
        title="My Profile"
        subtitle="Personal account overview, owned projects, and assigned tasks"
        breadcrumbs={[
          { label: "Dashboard", href: PROTECTED_ROUTES.DASHBOARD },
          { label: "My Profile" },
        ]}
      />

      {/* Profile Header */}
      <Paper elevation={0} sx={{ p: 3.5, mb: 3, border: "1px solid #e2e8f0" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 3, flexWrap: "wrap" }}>
          <Avatar
            sx={{
              width: 84,
              height: 84,
              background: "linear-gradient(135deg, #6366f1 0%, #7c3aed 100%)",
              fontSize: "1.75rem",
              fontWeight: 700,
            }}
          >
            {getInitials(userData.name, userData.email)}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h5" fontWeight={700} sx={{ mb: 1 }}>
              {userData.name || "Workspace Member"}
            </Typography>
            <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
              <Chip icon={<EmailIcon />} label={userData.email} variant="outlined" size="small" />
              {userData.created_at && (
                <Chip
                  icon={<CalendarTodayIcon />}
                  label={`Joined ${formatDate(userData.created_at)}`}
                  variant="outlined"
                  size="small"
                />
              )}
              <Chip
                label={userData.is_active !== false ? "Active Member" : "Inactive"}
                color={userData.is_active !== false ? "success" : "default"}
                size="small"
              />
            </Box>
          </Box>
        </Box>
      </Paper>

      {/* Stats */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard title="Projects" value={projects.length} icon={<FolderIcon />} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Assigned Tasks"
            value={tasks.length}
            icon={<AssignmentIcon />}
            accentColor="#0ea5e9"
            bgTint="rgba(14, 165, 233, 0.12)"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Completed"
            value={completedTasks}
            icon={<CheckCircleIcon />}
            accentColor="#10b981"
            bgTint="rgba(16, 185, 129, 0.12)"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Open Tasks"
            value={pendingTasks}
            icon={<PendingActionsIcon />}
            accentColor="#f59e0b"
            bgTint="rgba(245, 158, 11, 0.12)"
          />
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper elevation={0} sx={{ border: "1px solid #e2e8f0" }}>
        <Tabs
          value={tabValue}
          onChange={(_, val) => setTabValue(val)}
          sx={{ borderBottom: 1, borderColor: "divider", px: 2 }}
        >
          <Tab label="Account Details" />
          <Tab label={`Projects (${projects.length})`} />
          <Tab label={`Assigned Tasks (${tasks.length})`} />
        </Tabs>

        {tabValue === 0 && (
          <Box sx={{ p: 3 }}>
            <List disablePadding>
              <ListItem>
                <ListItemText primary="Full Name" secondary={userData.name || "Not specified"} />
              </ListItem>
              <Divider />
              <ListItem>
                <ListItemText primary="Email" secondary={userData.email} />
              </ListItem>
              <Divider />
              <ListItem>
                <ListItemText
                  primary="Member Since"
                  secondary={formatDate(userData.created_at, true)}
                />
              </ListItem>
            </List>
          </Box>
        )}

        {tabValue === 1 && (
          <Box sx={{ p: 3 }}>
            {projects.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                You are not assigned to any projects yet.
              </Typography>
            ) : (
              <List disablePadding>
                {projects.map((proj) => (
                  <ListItem
                    key={proj.id}
                    onClick={() => router.push(PROTECTED_ROUTES.PROJECTS)}
                    sx={{
                      mb: 1,
                      border: "1px solid #e2e8f0",
                      borderRadius: 2,
                      cursor: "pointer",
                      "&:hover": { bgcolor: "#f8fafc" },
                    }}
                  >
                    <ListItemText
                      primary={
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <FolderIcon fontSize="small" color="primary" />
                          <Typography fontWeight={600}>{proj.name}</Typography>
                          {proj.role && (
                            <Chip
                              label={proj.role === "owner" ? "Owner" : "Member"}
                              size="small"
                              color={proj.role === "owner" ? "primary" : "default"}
                            />
                          )}
                        </Box>
                      }
                      secondary={proj.description || "No description"}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Box>
        )}

        {tabValue === 2 && (
          <Box sx={{ p: 3 }}>
            {tasks.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No tasks currently assigned to you.
              </Typography>
            ) : (
              <List disablePadding>
                {tasks.map((task) => (
                  <ListItem
                    key={task.id}
                    onClick={() => router.push(PROTECTED_ROUTES.TASKS)}
                    sx={{
                      mb: 1,
                      border: "1px solid #e2e8f0",
                      borderRadius: 2,
                      cursor: "pointer",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 1.5,
                      "&:hover": { bgcolor: "#f8fafc" },
                    }}
                  >
                    <Box>
                      <Typography fontWeight={600}>{task.title}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {task.due_date ? `Due: ${formatDate(task.due_date)}` : "No due date"}
                      </Typography>
                    </Box>
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <StatusChip status={task.status} />
                      <PriorityChip priority={task.priority} />
                    </Box>
                  </ListItem>
                ))}
              </List>
            )}
          </Box>
        )}
      </Paper>
    </Container>
  );
}
