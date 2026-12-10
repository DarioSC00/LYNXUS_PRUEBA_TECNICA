import { NextRequest, NextResponse } from "next/server";
import type {
  AIAssistantResponse,
  AIInsight,
  AIRequestMode,
  AITaskSuggestion,
  AIWorkspaceSnapshot,
} from "@/domain/types";

interface AIPayload {
  mode: AIRequestMode;
  prompt?: string;
  projectId?: number;
  projectName?: string;
  projectDescription?: string;
  workspace: AIWorkspaceSnapshot;
}

interface WorkspaceMetrics {
  totalProjects: number;
  activeProjects: number;
  totalTasks: number;
  todoTasks: number;
  doingTasks: number;
  doneTasks: number;
  overdueTasks: Array<{ title: string; projectName: string; priority: string; dueDate: string }>;
  highPriorityOpen: Array<{ title: string; projectName: string; status: string }>;
  emptyProjects: string[];
  completionRate: number;
  healthScore: number;
}

function computeWorkspaceMetrics(workspace: AIWorkspaceSnapshot): WorkspaceMetrics {
  const projects = workspace.projects ?? [];
  const now = Date.now();

  let totalTasks = 0;
  let todoTasks = 0;
  let doingTasks = 0;
  let doneTasks = 0;
  const overdueTasks: WorkspaceMetrics["overdueTasks"] = [];
  const highPriorityOpen: WorkspaceMetrics["highPriorityOpen"] = [];
  const emptyProjects: string[] = [];

  for (const project of projects) {
    const tasks = project.tasks ?? [];
    if (tasks.length === 0 && !project.archived) {
      emptyProjects.push(project.name);
    }

    for (const task of tasks) {
      totalTasks += 1;
      if (task.status === "todo") todoTasks += 1;
      else if (task.status === "doing") doingTasks += 1;
      else if (task.status === "done") doneTasks += 1;

      if (task.priority === "high" && task.status !== "done") {
        highPriorityOpen.push({
          title: task.title,
          projectName: project.name,
          status: task.status,
        });
      }

      if (task.due_date && task.status !== "done") {
        const due = new Date(task.due_date).getTime();
        if (!Number.isNaN(due) && due < now) {
          overdueTasks.push({
            title: task.title,
            projectName: project.name,
            priority: task.priority,
            dueDate: task.due_date,
          });
        }
      }
    }
  }

  const completionRate = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 100;
  const overduePenalty = Math.min(35, overdueTasks.length * 10);
  const highPriorityPenalty = Math.min(20, highPriorityOpen.length * 4);
  const emptyPenalty = Math.min(15, emptyProjects.length * 5);
  const progressBonus = totalTasks > 0 ? Math.round(completionRate * 0.25) : 15;
  const healthScore = Math.max(
    15,
    Math.min(100, 75 + progressBonus - overduePenalty - highPriorityPenalty - emptyPenalty)
  );

  return {
    totalProjects: projects.length,
    activeProjects: projects.filter((p) => !p.archived).length,
    totalTasks,
    todoTasks,
    doingTasks,
    doneTasks,
    overdueTasks,
    highPriorityOpen,
    emptyProjects,
    completionRate,
    healthScore,
  };
}

function buildInsights(metrics: WorkspaceMetrics): AIInsight[] {
  const insights: AIInsight[] = [];

  if (metrics.overdueTasks.length > 0) {
    insights.push({
      id: "overdue-alert",
      severity: "critical",
      title: `${metrics.overdueTasks.length} overdue task${metrics.overdueTasks.length > 1 ? "s" : ""} detected`,
      detail: `Top priority: "${metrics.overdueTasks[0].title}" in ${metrics.overdueTasks[0].projectName}. Review due dates or reassign immediately.`,
      actionLabel: "Open Tasks",
      actionRoute: "/task",
    });
  }

  if (metrics.highPriorityOpen.length > 0) {
    insights.push({
      id: "high-priority-focus",
      severity: "warning",
      title: `${metrics.highPriorityOpen.length} high-priority task${metrics.highPriorityOpen.length > 1 ? "s" : ""} still open`,
      detail: `Focus next on "${metrics.highPriorityOpen[0].title}" (${metrics.highPriorityOpen[0].projectName}).`,
      actionLabel: "View Board",
      actionRoute: "/task",
    });
  }

  if (metrics.emptyProjects.length > 0) {
    insights.push({
      id: "empty-projects",
      severity: "info",
      title: `${metrics.emptyProjects.length} project${metrics.emptyProjects.length > 1 ? "s" : ""} without tasks`,
      detail: `${metrics.emptyProjects.slice(0, 2).join(", ")} ${metrics.emptyProjects.length > 2 ? "and more " : ""}have no tasks yet. Use AI Task Suggestions to bootstrap them.`,
      actionLabel: "Go to Projects",
      actionRoute: "/project",
    });
  }

  if (metrics.totalTasks > 0 && metrics.overdueTasks.length === 0) {
    insights.push({
      id: "healthy-schedule",
      severity: "success",
      title: "Zero overdue tasks",
      detail: `Completion rate is ${metrics.completionRate}% across ${metrics.totalTasks} total tasks.`,
    });
  }

  return insights;
}

function generateTaskSuggestions(projectName = "", projectDescription = ""): AITaskSuggestion[] {
  const context = `${projectName} ${projectDescription}`.toLowerCase();

  if (/(api|backend|database|db|auth|security|server|endpoint)/.test(context)) {
    return [
      {
        title: "Design data schema & API contracts",
        description: "Define core entities, request/response schemas, and validation rules.",
        priority: "high",
        status: "todo",
      },
      {
        title: "Implement authentication & role guards",
        description: "Secure protected endpoints and verify token expiration handling.",
        priority: "high",
        status: "todo",
      },
      {
        title: "Add integration tests for critical flows",
        description: "Cover happy paths, validation errors, and unauthorized cases.",
        priority: "medium",
        status: "todo",
      },
      {
        title: "Document API endpoints & environment setup",
        description: "Update OpenAPI docs and .env configuration examples.",
        priority: "low",
        status: "todo",
      },
    ];
  }

  if (/(ui|ux|front|design|web|landing|dashboard|mobile|react|next)/.test(context)) {
    return [
      {
        title: "Define component architecture & design tokens",
        description: "Align color palette, spacing, typography, and responsive breakpoints.",
        priority: "high",
        status: "todo",
      },
      {
        title: "Build core interactive views & state hooks",
        description: "Implement reusable UI components with loading and empty states.",
        priority: "high",
        status: "doing",
      },
      {
        title: "Add form validation & error boundaries",
        description: "Provide clear feedback for user actions and API errors.",
        priority: "medium",
        status: "todo",
      },
      {
        title: "Run accessibility & responsive QA pass",
        description: "Verify keyboard navigation, contrast, and mobile viewport layouts.",
        priority: "medium",
        status: "todo",
      },
    ];
  }

  if (/(launch|marketing|campaign|release|growth|client|onboarding)/.test(context)) {
    return [
      {
        title: "Define launch goals & target milestones",
        description: "Set success KPIs, audience segments, and target release window.",
        priority: "high",
        status: "todo",
      },
      {
        title: "Prepare launch assets & messaging",
        description: "Draft release notes, landing copy, and stakeholder briefing.",
        priority: "medium",
        status: "todo",
      },
      {
        title: "Coordinate pre-release checklist",
        description: "Verify analytics tracking, support docs, and team readiness.",
        priority: "high",
        status: "todo",
      },
      {
        title: "Post-launch review & feedback triage",
        description: "Collect initial user feedback and prioritize follow-up actions.",
        priority: "low",
        status: "todo",
      },
    ];
  }

  const label = projectName.trim() || "this project";
  return [
    {
      title: `Scope & requirements alignment for ${label}`,
      description: "Clarify deliverables, acceptance criteria, and key stakeholders.",
      priority: "high",
      status: "todo",
    },
    {
      title: "Break down core implementation milestones",
      description: "Divide primary work into measurable deliverables with realistic due dates.",
      priority: "high",
      status: "todo",
    },
    {
      title: "Assign owners & set review checkpoints",
      description: "Ensure every open item has an owner and weekly progress sync.",
      priority: "medium",
      status: "todo",
    },
    {
      title: "Quality verification & final sign-off",
      description: "Validate outcomes against goals and close completed items.",
      priority: "low",
      status: "todo",
    },
  ];
}

function buildLocalChatReply(payload: AIPayload, metrics: WorkspaceMetrics): string {
  const rawPrompt = (payload.prompt ?? "").trim();
  const q = rawPrompt.toLowerCase();
  const isSpanish = /[áéíóúñ¿¡]|\b(hola|que|qué|como|cómo|proyecto|tarea|tareas|ayuda|resumen|app|aplicacion|prioridad|vencid|estado)\b/.test(
    q
  );

  if (payload.mode === "project-summary") {
    const project = payload.workspace.projects.find((p) => p.id === payload.projectId);
    if (!project) {
      return isSpanish
        ? "No encontré ese proyecto en el contexto actual."
        : "I could not find that project in the current workspace snapshot.";
    }
    const total = project.tasks.length;
    const done = project.tasks.filter((t) => t.status === "done").length;
    const doing = project.tasks.filter((t) => t.status === "doing").length;
    const high = project.tasks.filter((t) => t.priority === "high" && t.status !== "done").length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;

    return [
      `### Project Brief: ${project.name}`,
      `- **Progress:** ${done}/${total} tasks completed (${pct}%)`,
      `- **Active work:** ${doing} task(s) in progress · ${project.memberCount} member(s)`,
      `- **Attention needed:** ${high} open high-priority task(s)`,
      total === 0
        ? "- **Recommendation:** This project has no tasks yet. Use **AI Suggest Tasks** below to scaffold an actionable plan."
        : high > 0
        ? "- **Recommendation:** Tackle open high-priority tasks first to keep delivery on track."
        : "- **Recommendation:** Workflow looks balanced—keep updating task statuses on the Kanban board.",
    ].join("\n");
  }

  if (/(how|what is|about|help|guide|feature|use|como|qué es|que es|acerca|funciona|ayuda|app|lynxus)/.test(q)) {
    if (isSpanish) {
      return [
        "### Acerca de Lynxus Task Manager",
        "**Lynxus Task** es una plataforma colaborativa para gestionar **Proyectos, Tareas, Equipos y Comentarios** en un flujo ágil:",
        "- **Dashboard (`/dashboard`):** Métricas en tiempo real, progreso por proyecto, alertas de vencimiento y resumen inteligente.",
        "- **Projects (`/project`):** Crea proyectos, asigna miembros del equipo, comenta y despliega tareas con reordenamiento Drag & Drop.",
        "- **Tasks (`/task`):** Cambia entre vista **Lista** y tablero **Kanban** (`To Do`, `In Progress`, `Completed`), filtra por estado, prioridad o proyecto.",
        "- **Lynxus AI (`/ai` y Copilot):** Analiza riesgos de tu espacio de trabajo, calcula el Health Score y genera tareas sugeridas automáticamente.",
        `\nActualmente tu espacio tiene **${metrics.totalProjects} proyecto(s)** y **${metrics.totalTasks} tarea(s)** (${metrics.completionRate}% completadas).`,
      ].join("\n");
    }

    return [
      "### About Lynxus Task Manager",
      "**Lynxus Task** is a collaborative workspace built to organize **Projects, Tasks, Team Members, and Discussions**:",
      "- **Dashboard (`/dashboard`):** Live workspace KPIs, project completion progress, overdue alerts, and AI health insights.",
      "- **Projects (`/project`):** Create projects, invite collaborators, discuss via comments, and expand inline sortable task lists.",
      "- **Tasks (`/task`):** Switch between **List View** and **Kanban Board** (`To Do`, `In Progress`, `Completed`) with instant status updates and filters.",
      "- **Lynxus AI (`/ai` & Copilot Drawer):** Audits workload bottlenecks, computes a Workspace Health Score, and generates ready-to-add task breakdowns.",
      `\nRight now your workspace has **${metrics.totalProjects} project(s)** and **${metrics.totalTasks} task(s)** (${metrics.completionRate}% complete).`,
    ].join("\n");
  }

  if (/(overdue|risk|bottleneck|urgent|priority|vencid|riesgo|urgente|prioridad)/.test(q)) {
    if (metrics.overdueTasks.length === 0 && metrics.highPriorityOpen.length === 0) {
      return isSpanish
        ? `¡Todo bajo control! No tienes tareas vencidas ni tareas abiertas de prioridad alta. Tu tasa de completado es **${metrics.completionRate}%** (Health Score: **${metrics.healthScore}/100**).`
        : `Everything looks clean! You have **0 overdue tasks** and **0 open high-priority bottlenecks**. Current completion rate is **${metrics.completionRate}%** (Health Score: **${metrics.healthScore}/100**).`;
    }

    const lines = [
      isSpanish ? "### Radar de Prioridades y Riesgos" : "### Priority & Risk Radar",
      `- **Overdue tasks:** ${metrics.overdueTasks.length}`,
      `- **High-priority open tasks:** ${metrics.highPriorityOpen.length}`,
    ];
    if (metrics.overdueTasks.length > 0) {
      lines.push(
        `\n**Overdue:**\n${metrics.overdueTasks
          .slice(0, 4)
          .map((t) => `- **${t.title}** (${t.projectName})`)
          .join("\n")}`
      );
    }
    if (metrics.highPriorityOpen.length > 0) {
      lines.push(
        `\n**High Priority Next:**\n${metrics.highPriorityOpen
          .slice(0, 4)
          .map((t) => `- **${t.title}** (${t.projectName}) — *${t.status}*`)
          .join("\n")}`
      );
    }
    return lines.join("\n");
  }

  if (/(suggest|create|plan|idea|breakdown|suger|genera|tareas para)/.test(q)) {
    return isSpanish
      ? "He generado una propuesta de tareas accionables basada en tu espacio de trabajo. Puedes revisarlas abajo o usar **AI Suggest Tasks** dentro de cualquier proyecto para añadirlas en 1 clic."
      : "I generated an actionable task breakdown below based on your workspace context. You can also trigger **AI Suggest Tasks** directly inside any project to add tasks in one click.";
  }

  // Default: comprehensive workspace digest
  if (isSpanish) {
    return [
      `### Resumen Inteligente de tu Espacio (Health Score: ${metrics.healthScore}/100)`,
      `- **Proyectos:** ${metrics.activeProjects} activos (${metrics.totalProjects} totales)`,
      `- **Tareas:** ${metrics.totalTasks} totales → **${metrics.todoTasks}** pendientes, **${metrics.doingTasks}** en progreso, **${metrics.doneTasks}** completadas (${metrics.completionRate}%)`,
      metrics.overdueTasks.length > 0
        ? `- **Alerta:** Tienes **${metrics.overdueTasks.length}** tarea(s) vencida(s), empezando por *"${metrics.overdueTasks[0].title}"*.`
        : "- **Fechas:** No hay tareas vencidas actualmente.",
      metrics.highPriorityOpen.length > 0
        ? `- **Siguiente paso recomendado:** Prioriza *"${metrics.highPriorityOpen[0].title}"* en **${metrics.highPriorityOpen[0].projectName}**.`
        : "- **Recomendación:** Excelente ritmo. Puedes revisar tus proyectos vacíos o planificar el siguiente sprint.",
    ].join("\n");
  }

  return [
    `### Workspace Intelligence Summary (Health Score: ${metrics.healthScore}/100)`,
    `- **Projects:** ${metrics.activeProjects} active (${metrics.totalProjects} total)`,
    `- **Tasks:** ${metrics.totalTasks} total → **${metrics.todoTasks}** To Do, **${metrics.doingTasks}** In Progress, **${metrics.doneTasks}** Completed (${metrics.completionRate}%)`,
    metrics.overdueTasks.length > 0
      ? `- **Risk Alert:** **${metrics.overdueTasks.length}** overdue task(s), starting with *"${metrics.overdueTasks[0].title}"*.`
      : "- **Schedule:** No overdue tasks detected.",
    metrics.highPriorityOpen.length > 0
      ? `- **Next Best Action:** Focus on *"${metrics.highPriorityOpen[0].title}"* in **${metrics.highPriorityOpen[0].projectName}**.`
      : "- **Next Best Action:** Steady momentum! Consider breaking down upcoming goals in your active projects.",
  ].join("\n");
}

async function tryExternalLLM(
  payload: AIPayload,
  metrics: WorkspaceMetrics
): Promise<string | null> {
  const openAiKey = process.env.OPENAI_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  const systemContext = [
    "You are Lynxus AI, the built-in copilot for Lynxus Task Manager (a collaborative Next.js + FastAPI project & task management app).",
    "Answer concisely using markdown bullet points, matching the user's language (English or Spanish).",
    `Live workspace metrics: ${JSON.stringify({
      projects: payload.workspace.projects.map((p) => ({
        name: p.name,
        description: p.description,
        memberCount: p.memberCount,
        taskCount: p.tasks.length,
      })),
      metrics,
    })}`,
  ].join("\n");

  const userMessage =
    payload.prompt?.trim() ||
    `Analyze the workspace in mode "${payload.mode}"${payload.projectName ? ` for project "${payload.projectName}"` : ""}.`;

  if (openAiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          messages: [
            { role: "system", content: systemContext },
            { role: "user", content: userMessage },
          ],
          temperature: 0.4,
          max_tokens: 450,
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const text = json.choices?.[0]?.message?.content?.trim();
        if (text) return text;
      }
    } catch {
      // Fallback to local engine if external API is unreachable
    }
  }

  if (geminiKey) {
    try {
      const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: `${systemContext}\n\nUser request: ${userMessage}` }],
              },
            ],
          }),
        }
      );
      if (res.ok) {
        const json = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) return text;
      }
    } catch {
      // Fallback to local engine
    }
  }

  return null;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as AIPayload;
    const workspace: AIWorkspaceSnapshot = body?.workspace ?? { projects: [] };
    const mode: AIRequestMode = body?.mode ?? "chat";

    const metrics = computeWorkspaceMetrics(workspace);
    const insights = buildInsights(metrics);
    const shouldIncludeSuggestions =
      mode === "suggest-tasks" ||
      /(suggest|create|plan|idea|breakdown|suger|genera)/.test((body?.prompt ?? "").toLowerCase());

    const suggestedTasks = shouldIncludeSuggestions
      ? generateTaskSuggestions(body?.projectName, body?.projectDescription)
      : undefined;

    const llmReply = await tryExternalLLM(body, metrics);
    const reply = llmReply ?? buildLocalChatReply({ ...body, mode, workspace }, metrics);

    const response: AIAssistantResponse = {
      reply,
      provider: llmReply ? "llm" : "local-engine",
      healthScore: metrics.healthScore,
      insights,
      suggestedTasks,
      followUpPrompts: [
        "Analyze my workload & risks",
        "How does Lynxus Task work?",
        "Suggest tasks for my active project",
      ],
    };

    return NextResponse.json(response, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Unable to process AI request at this time." },
      { status: 400 }
    );
  }
}
