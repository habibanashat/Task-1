export const STATUSES = [
  {
    id: "todo",
    label: "To Do",
    description: "Ready to pick up",
    color: "#7b849b",
    soft: "#f0f2f6",
    dot: "#98a2b3",
  },
  {
    id: "progress",
    label: "In Progress",
    description: "Actively being worked on",
    color: "#5a5bd6",
    soft: "#eeeeff",
    dot: "#6162dd",
  },
  {
    id: "review",
    label: "Review",
    description: "Waiting for feedback",
    color: "#c47b0a",
    soft: "#fff6e6",
    dot: "#e6a11a",
  },
  {
    id: "done",
    label: "Done",
    description: "Completed this sprint",
    color: "#0b8f66",
    soft: "#eaf8f2",
    dot: "#18b47f",
  },
];

export const STATUS_MAP = Object.fromEntries(STATUSES.map((item) => [item.id, item]));
export const STATUS_IDS = STATUSES.map((item) => item.id);

export const PRIORITIES = [
  { id: "low", label: "Low", color: "#4d7c67", bg: "#edf7f2", dot: "#4caf87", weight: 1 },
  { id: "medium", label: "Medium", color: "#b26b00", bg: "#fff6e9", dot: "#e8a11a", weight: 2 },
  { id: "high", label: "High", color: "#c33d4d", bg: "#fff0f1", dot: "#e35b6a", weight: 3 },
];

export const PRIORITY_MAP = Object.fromEntries(
  PRIORITIES.map((item) => [item.id, item]),
);

export const MEMBERS = [
  {
    id: "alex",
    name: "Alex Morgan",
    role: "Product Lead",
    initials: "AM",
    color: "#4d4fc6",
    bg: "#ededff",
  },
  {
    id: "sofia",
    name: "Sofia Chen",
    role: "Product Designer",
    initials: "SC",
    color: "#b23a7a",
    bg: "#fdeef6",
  },
  {
    id: "marcus",
    name: "Marcus Lee",
    role: "Frontend Engineer",
    initials: "ML",
    color: "#97610a",
    bg: "#fff5e3",
  },
  {
    id: "priya",
    name: "Priya Nair",
    role: "Content Strategist",
    initials: "PN",
    color: "#087a61",
    bg: "#e8f8f2",
  },
];

export const MEMBER_MAP = Object.fromEntries(MEMBERS.map((member) => [member.id, member]));

export const LABELS = [
  { name: "Design", color: "#6554c0", bg: "#f0edff" },
  { name: "Development", color: "#2368a9", bg: "#eaf4ff" },
  { name: "Marketing", color: "#a93b6e", bg: "#fdecf4" },
  { name: "Research", color: "#0b7b6b", bg: "#e9f8f4" },
  { name: "Planning", color: "#946200", bg: "#fff5df" },
  { name: "Meetings", color: "#a94a2e", bg: "#fff0eb" },
];

export const LABEL_MAP = Object.fromEntries(LABELS.map((item) => [item.name, item]));

const FALLBACK_LABEL_COLORS = [
  { color: "#40577a", bg: "#edf2f9" },
  { color: "#71529e", bg: "#f2ecfb" },
  { color: "#7c6424", bg: "#f8f4e6" },
];

export function getLabelMeta(name = "") {
  if (LABEL_MAP[name]) return LABEL_MAP[name];
  const hash = String(name)
    .split("")
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return FALLBACK_LABEL_COLORS[hash % FALLBACK_LABEL_COLORS.length];
}

export const DEFAULT_FILTERS = {
  search: "",
  status: "all",
  priority: "all",
  label: "all",
  assignee: "all",
  timeline: "all",
  sortBy: "manual",
};

export function createTaskId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function getDueDifference(task) {
  if (!task?.dueDate) return null;
  const due = new Date(`${task.dueDate}T00:00:00`);
  const today = new Date();
  due.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  return Math.round((due - today) / 86_400_000);
}

export function isOverdue(task) {
  const difference = getDueDifference(task);
  return task.status !== "done" && difference !== null && difference < 0;
}

export function isDueSoon(task) {
  const difference = getDueDifference(task);
  return (
    task.status !== "done" &&
    difference !== null &&
    difference >= 0 &&
    difference <= 3
  );
}

export function getTaskStats(tasks) {
  const stats = {
    total: tasks.length,
    todo: 0,
    progress: 0,
    review: 0,
    done: 0,
    overdue: 0,
    dueSoon: 0,
    highPriority: 0,
    completionRate: 0,
  };
  tasks.forEach((task) => {
    if (stats[task.status] !== undefined) stats[task.status] += 1;
    if (isOverdue(task)) stats.overdue += 1;
    if (isDueSoon(task)) stats.dueSoon += 1;
    if (task.priority === "high" && task.status !== "done") stats.highPriority += 1;
  });
  stats.completionRate = tasks.length
    ? Math.round((stats.done / tasks.length) * 100)
    : 0;
  return stats;
}

export function getPriorityWeight(priority) {
  return PRIORITY_MAP[priority]?.weight || 0;
}

export function applyTaskFilters(tasks, filters = DEFAULT_FILTERS) {
  const search = String(filters.search || "").trim().toLowerCase();
  let result = tasks.filter((task) => {
    if (search) {
      const haystack = [
        task.title,
        task.description,
        ...(task.tags || []),
        task.assignee,
        MEMBER_MAP[task.assignee]?.name || "",
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    if (filters.status !== "all" && task.status !== filters.status) return false;
    if (filters.priority !== "all" && task.priority !== filters.priority) return false;
    if (filters.label !== "all" && !(task.tags || []).includes(filters.label)) {
      return false;
    }
    if (filters.assignee !== "all" && task.assignee !== filters.assignee) {
      return false;
    }
    if (filters.timeline === "overdue" && !isOverdue(task)) return false;
    if (filters.timeline === "today" && getDueDifference(task) !== 0) return false;
    if (filters.timeline === "week") {
      const difference = getDueDifference(task);
      if (task.status === "done" || difference === null || difference < 0 || difference > 7) {
        return false;
      }
    }
    if (filters.timeline === "completed" && task.status !== "done") return false;
    return true;
  });

  if (filters.sortBy === "due") {
    result = [...result].sort((a, b) =>
      String(a.dueDate || "9999").localeCompare(String(b.dueDate || "9999")),
    );
  } else if (filters.sortBy === "priority") {
    result = [...result].sort(
      (a, b) => getPriorityWeight(b.priority) - getPriorityWeight(a.priority),
    );
  } else if (filters.sortBy === "title") {
    result = [...result].sort((a, b) => a.title.localeCompare(b.title));
  } else if (filters.sortBy === "recent") {
    result = [...result].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    );
  }
  return result;
}

export function countActiveFilters(filters) {
  return ["status", "priority", "label", "assignee", "timeline"].filter(
    (key) => filters[key] && filters[key] !== "all",
  ).length + (filters.search?.trim() ? 1 : 0);
}

export function groupTasksByStatus(tasks) {
  return STATUS_IDS.reduce((groups, status) => {
    groups[status] = tasks.filter((task) => task.status === status);
    return groups;
  }, {});
}

export function exportTasksAsCsv(tasks) {
  const headers = [
    "Title",
    "Status",
    "Priority",
    "Due date",
    "Assignee",
    "Labels",
    "Description",
  ];
  const escape = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const rows = tasks.map((task) =>
    [
      task.title,
      STATUS_MAP[task.status]?.label || task.status,
      PRIORITY_MAP[task.priority]?.label || task.priority,
      task.dueDate,
      MEMBER_MAP[task.assignee]?.name || "Unassigned",
      (task.tags || []).join(", "),
      task.description,
    ]
      .map(escape)
      .join(","),
  );
  const csv = [headers.map(escape).join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `planora-tasks-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
