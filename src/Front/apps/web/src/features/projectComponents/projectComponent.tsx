"use client";

import React, { useState } from "react";
import {
  Box,
  CircularProgress,
  Collapse,
  Container,
  IconButton,
  InputAdornment,
  LinearProgress,
  List,
  ListItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  Chip,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import AddTaskIcon from "@mui/icons-material/AddTask";
import GroupAddIcon from "@mui/icons-material/GroupAdd";
import FolderIcon from "@mui/icons-material/Folder";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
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
import type { Project, Task } from "@/domain/types";
import { formatDate } from "@/domain/formatters";
import { PageHeader } from "@/shared/components/PageHeader";
import { EmptyState } from "@/shared/components/EmptyState";
import { PaginationBar } from "@/shared/components/PaginationBar";
import { StatusChip } from "@/shared/components/StatusChip";
import { PriorityChip } from "@/shared/components/PriorityChip";
import { useProjects } from "./hooks/useProjects";
import ProjectCreateComponent from "./projectCreateComponent";
import ProjectDetail from "./detailProject";
import AddMembersModal from "./addMembersModal";
import TaskCreateComponent from "../taskComponents/taskCreateComponent";
import TaskDetail from "../taskComponents/taskDetail";

function SortableProjectTaskItem({
  task,
  onSelect,
}: {
  task: Task;
  onSelect: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  });

  return (
    <ListItem
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
      }}
      sx={{
        bgcolor: "#ffffff",
        mb: 1,
        borderRadius: 2,
        border: "1px solid #e2e8f0",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 2,
        py: 1.25,
        px: 2,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0, flex: 1 }}>
        <IconButton
          size="small"
          {...attributes}
          {...listeners}
          aria-label="Drag task"
          sx={{ cursor: isDragging ? "grabbing" : "grab", color: "text.secondary" }}
        >
          <DragIndicatorIcon fontSize="small" />
        </IconButton>

        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="body2"
            fontWeight={600}
            onClick={onSelect}
            sx={{
              cursor: "pointer",
              "&:hover": { color: "primary.main", textDecoration: "underline" },
            }}
          >
            {task.title}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Due: {formatDate(task.due_date)}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexShrink: 0 }}>
        <StatusChip status={task.status} />
        <PriorityChip priority={task.priority} />
      </Box>
    </ListItem>
  );
}

function getProjectHealthChip(project: Project, tasks: Task[]) {
  if (project.archived) {
    return <Chip label="Archived" size="small" color="default" />;
  }
  const allDone = tasks.length > 0 && tasks.every((t) => t.status === "done");
  const hasDoing = tasks.some((t) => t.status === "doing");
  if (allDone) return <Chip label="Completed" size="small" color="success" />;
  if (hasDoing) return <Chip label="In Progress" size="small" color="info" />;
  return <Chip label="Active" size="small" color="primary" />;
}

export default function ProjectList() {
  const {
    projects,
    tasksByProject,
    tasksLoading,
    expanded,
    loading,
    searchQuery,
    currentPage,
    totalItems,
    pageSize,
    setCurrentPage,
    handleSearchChange,
    toggleExpand,
    reloadTasksFor,
    refreshProjects,
    reorderProjectTasks,
  } = useProjects(6);

  const [detailProjectId, setDetailProjectId] = useState<number | null>(null);
  const [taskCreateProjectId, setTaskCreateProjectId] = useState<number | null>(null);
  const [membersProjectId, setMembersProjectId] = useState<number | null>(null);
  const [selectedTask, setSelectedTask] = useState<{ taskId: number; projectId: number } | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <PageHeader
        title="Projects"
        subtitle={loading ? "Loading projects..." : `${totalItems} collaborative project${totalItems !== 1 ? "s" : ""}`}
        breadcrumbs={[
          { label: "Dashboard", href: PROTECTED_ROUTES.DASHBOARD },
          { label: "Projects" },
        ]}
        actions={<ProjectCreateComponent onCreated={refreshProjects} />}
      />

      <Paper elevation={0} sx={{ mb: 3, p: 2, border: "1px solid #e2e8f0" }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search projects by name..."
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={<FolderIcon />}
          title="No projects found"
          description={
            searchQuery
              ? "Try clearing or changing your search query."
              : "Create your first project to start organizing tasks and team members."
          }
          action={<ProjectCreateComponent onCreated={refreshProjects} />}
        />
      ) : (
        <>
          <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid #e2e8f0" }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: 52 }} />
                  <TableCell>Project</TableCell>
                  <TableCell sx={{ width: 170 }}>Progress</TableCell>
                  <TableCell sx={{ width: 130 }}>Status</TableCell>
                  <TableCell sx={{ width: 150 }}>Created</TableCell>
                  <TableCell sx={{ width: 120, textAlign: "center" }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {projects.map((project) => {
                  const isExpanded = Boolean(expanded[project.id]);
                  const projectTasks = tasksByProject[project.id] ?? [];
                  const doneCount = projectTasks.filter((t) => t.status === "done").length;
                  const pct = projectTasks.length > 0 ? Math.round((doneCount / projectTasks.length) * 100) : 0;

                  return (
                    <React.Fragment key={project.id}>
                      <TableRow hover>
                        <TableCell>
                          <IconButton
                            size="small"
                            onClick={() => toggleExpand(project.id)}
                            aria-label={isExpanded ? "Collapse tasks" : "Expand tasks"}
                          >
                            {isExpanded ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                          </IconButton>
                        </TableCell>

                        <TableCell>
                          <Box
                            onClick={() => setDetailProjectId(project.id)}
                            sx={{
                              cursor: "pointer",
                              "&:hover .proj-name": { color: "primary.main" },
                            }}
                          >
                            <Typography className="proj-name" variant="body1" fontWeight={600}>
                              {project.name}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 460 }}>
                              {project.description || "No description"}
                            </Typography>
                          </Box>
                        </TableCell>

                        <TableCell>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <LinearProgress
                              variant="determinate"
                              value={pct}
                              sx={{ flex: 1, height: 7, borderRadius: 4, bgcolor: "#e2e8f0" }}
                            />
                            <Typography variant="caption" fontWeight={600} color="text.secondary">
                              {doneCount}/{projectTasks.length}
                            </Typography>
                          </Box>
                        </TableCell>

                        <TableCell>{getProjectHealthChip(project, projectTasks)}</TableCell>

                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {formatDate(project.created_at)}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Box sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}>
                            <Tooltip title="Add task">
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => setTaskCreateProjectId(project.id)}
                              >
                                <AddTaskIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Manage members">
                              <IconButton
                                size="small"
                                color="secondary"
                                onClick={() => setMembersProjectId(project.id)}
                              >
                                <GroupAddIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>

                      <TableRow>
                        <TableCell sx={{ py: 0, borderBottom: isExpanded ? undefined : "none" }} colSpan={6}>
                          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                            <Box sx={{ py: 2.5, px: 3, bgcolor: "#f8fafc" }}>
                              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
                                <Typography variant="subtitle2" fontWeight={700}>
                                  Tasks ({projectTasks.length})
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  Drag handle to reorder · Click title for details
                                </Typography>
                              </Box>

                              {tasksLoading[project.id] ? (
                                <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
                                  <CircularProgress size={22} />
                                </Box>
                              ) : projectTasks.length === 0 ? (
                                <Typography variant="body2" color="text.secondary">
                                  No tasks in this project yet.
                                </Typography>
                              ) : (
                                <DndContext
                                  sensors={sensors}
                                  collisionDetection={closestCenter}
                                  onDragEnd={(event) => reorderProjectTasks(project.id, event)}
                                >
                                  <SortableContext
                                    items={projectTasks.map((t) => t.id)}
                                    strategy={verticalListSortingStrategy}
                                  >
                                    <List dense disablePadding>
                                      {projectTasks.map((task) => (
                                        <SortableProjectTaskItem
                                          key={task.id}
                                          task={task}
                                          onSelect={() =>
                                            setSelectedTask({ taskId: task.id, projectId: project.id })
                                          }
                                        />
                                      ))}
                                    </List>
                                  </SortableContext>
                                </DndContext>
                              )}
                            </Box>
                          </Collapse>
                        </TableCell>
                      </TableRow>
                    </React.Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          <PaginationBar
            currentPage={currentPage}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            disabled={loading}
          />
        </>
      )}

      <ProjectDetail
        projectId={detailProjectId}
        open={detailProjectId !== null}
        onClose={() => setDetailProjectId(null)}
        onUpdate={() => {
          if (detailProjectId !== null) reloadTasksFor(detailProjectId);
        }}
      />

      {taskCreateProjectId !== null && (
        <TaskCreateComponent
          projectId={taskCreateProjectId}
          open
          onClose={() => setTaskCreateProjectId(null)}
          onCreated={() => {
            const targetId = taskCreateProjectId;
            setTaskCreateProjectId(null);
            reloadTasksFor(targetId);
          }}
        />
      )}

      {membersProjectId !== null && (
        <AddMembersModal
          projectId={membersProjectId}
          open
          onClose={() => setMembersProjectId(null)}
          onMemberChanged={refreshProjects}
        />
      )}

      {selectedTask && (
        <TaskDetail
          taskId={selectedTask.taskId}
          open
          onClose={() => setSelectedTask(null)}
          onUpdate={() => {
            reloadTasksFor(selectedTask.projectId);
          }}
        />
      )}
    </Container>
  );
}
