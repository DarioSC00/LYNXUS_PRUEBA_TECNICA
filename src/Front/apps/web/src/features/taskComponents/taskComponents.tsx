"use client";

import React, { useState } from "react";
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
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import AddTaskIcon from "@mui/icons-material/AddTask";
import AssignmentIcon from "@mui/icons-material/Assignment";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import SearchIcon from "@mui/icons-material/Search";
import ViewKanbanIcon from "@mui/icons-material/ViewKanban";
import ViewListIcon from "@mui/icons-material/ViewList";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { PROTECTED_ROUTES } from "@/routes/appPrivateRoutes";
import { TASK_PRIORITY_OPTIONS, TASK_STATUS_OPTIONS } from "@/domain/constants";
import { formatDate, isTaskOverdue } from "@/domain/formatters";
import type { Task, TaskPriority, TaskStatus } from "@/domain/types";
import { PageHeader } from "@/shared/components/PageHeader";
import { EmptyState } from "@/shared/components/EmptyState";
import { StatusChip } from "@/shared/components/StatusChip";
import { PriorityChip } from "@/shared/components/PriorityChip";
import { useTasks } from "./hooks/useTasks";
import TaskDetail from "./taskDetail";
import TaskCreateComponent from "./taskCreateComponent";

function SortableTaskRow({ task, onSelect }: { task: Task; onSelect: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  });

  const overdue = isTaskOverdue(task);

  return (
    <TableRow
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
      }}
      hover
    >
      <TableCell
        {...attributes}
        {...listeners}
        sx={{ width: 42, cursor: isDragging ? "grabbing" : "grab" }}
      >
        <DragIndicatorIcon sx={{ color: "text.secondary" }} />
      </TableCell>
      <TableCell onClick={onSelect} sx={{ cursor: "pointer" }}>
        <Typography variant="body1" fontWeight={600}>
          {task.title}
        </Typography>
        <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 420 }}>
          {task.description || "No description"}
        </Typography>
      </TableCell>
      <TableCell onClick={onSelect} sx={{ cursor: "pointer" }}>
        <Chip
          label={task.project_name || (task.project_id ? `Project #${task.project_id}` : "-")}
          size="small"
          variant="outlined"
        />
      </TableCell>
      <TableCell onClick={onSelect} sx={{ cursor: "pointer" }}>
        <Typography
          variant="body2"
          sx={{
            color: overdue ? "error.main" : "text.primary",
            fontWeight: overdue ? 700 : 400,
          }}
        >
          {formatDate(task.due_date)} {overdue ? "· Overdue" : ""}
        </Typography>
      </TableCell>
      <TableCell onClick={onSelect} sx={{ cursor: "pointer" }}>
        <StatusChip status={task.status} />
      </TableCell>
      <TableCell onClick={onSelect} sx={{ cursor: "pointer" }}>
        <PriorityChip priority={task.priority} />
      </TableCell>
    </TableRow>
  );
}

export default function TaskList() {
  const {
    tasks,
    projects,
    loading,
    query,
    projectIdFilter,
    statusFilter,
    priorityFilter,
    setQuery,
    setProjectIdFilter,
    setStatusFilter,
    setPriorityFilter,
    refresh,
    reorderTasks,
    updateTaskStatus,
  } = useTasks();

  const [viewMode, setViewMode] = useState<"list" | "board">("board");
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const defaultCreateProjectId =
    projectIdFilter !== "" ? Number(projectIdFilter) : projects[0]?.id ?? null;

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <PageHeader
        title="Tasks"
        subtitle={loading ? "Loading tasks..." : `${tasks.length} task${tasks.length !== 1 ? "s" : ""} across your workspace`}
        breadcrumbs={[
          { label: "Dashboard", href: PROTECTED_ROUTES.DASHBOARD },
          { label: "Tasks" },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1.5, alignItems: "center", flexWrap: "wrap" }}>
            <ToggleButtonGroup
              size="small"
              exclusive
              value={viewMode}
              onChange={(_, val) => {
                if (val) setViewMode(val);
              }}
            >
              <ToggleButton value="board" aria-label="Kanban board view">
                <ViewKanbanIcon fontSize="small" sx={{ mr: 0.5 }} />
                Board
              </ToggleButton>
              <ToggleButton value="list" aria-label="List view">
                <ViewListIcon fontSize="small" sx={{ mr: 0.5 }} />
                List
              </ToggleButton>
            </ToggleButtonGroup>

            {defaultCreateProjectId !== null && (
              <Button
                variant="contained"
                startIcon={<AddTaskIcon />}
                onClick={() => setCreateOpen(true)}
              >
                New Task
              </Button>
            )}
          </Box>
        }
      />

      {/* Filter Bar */}
      <Paper elevation={0} sx={{ mb: 3, p: 2, border: "1px solid #e2e8f0" }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search tasks by title..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 4, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Project</InputLabel>
              <Select
                value={projectIdFilter}
                label="Project"
                onChange={(e) =>
                  setProjectIdFilter(e.target.value === "" ? "" : Number(e.target.value))
                }
              >
                <MenuItem value="">All projects</MenuItem>
                {projects.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, sm: 4, md: 2.5 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                label="Status"
                onChange={(e) => setStatusFilter(e.target.value as TaskStatus | "")}
              >
                <MenuItem value="">All statuses</MenuItem>
                {TASK_STATUS_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, sm: 4, md: 2.5 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Priority</InputLabel>
              <Select
                value={priorityFilter}
                label="Priority"
                onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | "")}
              >
                <MenuItem value="">All priorities</MenuItem>
                {TASK_PRIORITY_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={<AssignmentIcon />}
          title="No tasks match your filters"
          description={
            projects.length === 0
              ? "Create a project first before adding tasks."
              : "Adjust your filters or create a new task right away."
          }
          action={
            defaultCreateProjectId !== null ? (
              <Button
                variant="contained"
                startIcon={<AddTaskIcon />}
                onClick={() => setCreateOpen(true)}
              >
                Create First Task
              </Button>
            ) : undefined
          }
        />
      ) : viewMode === "board" ? (
        /* Kanban Board View */
        <Grid container spacing={2.5}>
          {TASK_STATUS_OPTIONS.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.value);
            return (
              <Grid key={col.value} size={{ xs: 12, md: 4 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    bgcolor: "#f1f5f9",
                    border: "1px solid #e2e8f0",
                    minHeight: 420,
                    display: "flex",
                    flexDirection: "column",
                    gap: 1.5,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      pb: 1,
                      borderBottom: `2px solid ${col.accentHex}`,
                    }}
                  >
                    <Typography variant="subtitle1" fontWeight={700}>
                      {col.label}
                    </Typography>
                    <Chip label={colTasks.length} size="small" />
                  </Box>

                  {colTasks.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: "center" }}>
                      No tasks in {col.label}
                    </Typography>
                  ) : (
                    colTasks.map((task) => {
                      const overdue = isTaskOverdue(task);
                      return (
                        <Card
                          key={task.id}
                          elevation={0}
                          sx={{
                            cursor: "pointer",
                            transition: "transform 0.15s ease, box-shadow 0.15s ease",
                            "&:hover": {
                              transform: "translateY(-2px)",
                              boxShadow: "0 8px 20px -6px rgba(15, 23, 42, 0.12)",
                            },
                          }}
                          onClick={() => setSelectedTaskId(task.id)}
                        >
                          <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1, mb: 1 }}>
                              <PriorityChip priority={task.priority} />
                              {task.project_name && (
                                <Chip label={task.project_name} size="small" variant="outlined" />
                              )}
                            </Box>

                            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 0.5 }}>
                              {task.title}
                            </Typography>

                            {task.description && (
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{
                                  display: "-webkit-box",
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: "vertical",
                                  overflow: "hidden",
                                  mb: 1.25,
                                }}
                              >
                                {task.description}
                              </Typography>
                            )}

                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 1,
                                mt: 1,
                                pt: 1,
                                borderTop: "1px solid #f1f5f9",
                              }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Typography
                                variant="caption"
                                sx={{ color: overdue ? "error.main" : "text.secondary", fontWeight: overdue ? 700 : 500 }}
                              >
                                {task.due_date ? `Due ${formatDate(task.due_date)}` : "No due date"}
                              </Typography>

                              <Select
                                size="small"
                                value={task.status}
                                onChange={(e) =>
                                  updateTaskStatus(task.id, e.target.value as TaskStatus)
                                }
                                sx={{ fontSize: "0.75rem", height: 28 }}
                              >
                                {TASK_STATUS_OPTIONS.map((opt) => (
                                  <MenuItem key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </MenuItem>
                                ))}
                              </Select>
                            </Box>
                          </CardContent>
                        </Card>
                      );
                    })
                  )}
                </Paper>
              </Grid>
            );
          })}
        </Grid>
      ) : (
        /* Sortable List View */
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={reorderTasks}>
          <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid #e2e8f0" }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: 42 }} />
                  <TableCell>Task</TableCell>
                  <TableCell>Project</TableCell>
                  <TableCell>Due Date</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Priority</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <SortableContext
                  items={tasks.map((t) => t.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {tasks.map((task) => (
                    <SortableTaskRow
                      key={task.id}
                      task={task}
                      onSelect={() => setSelectedTaskId(task.id)}
                    />
                  ))}
                </SortableContext>
              </TableBody>
            </Table>
          </TableContainer>
        </DndContext>
      )}

      {selectedTaskId !== null && (
        <TaskDetail
          taskId={selectedTaskId}
          open
          onClose={() => setSelectedTaskId(null)}
          onUpdate={refresh}
        />
      )}

      {defaultCreateProjectId !== null && (
        <TaskCreateComponent
          projectId={defaultCreateProjectId}
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onCreated={refresh}
        />
      )}
    </Container>
  );
}
