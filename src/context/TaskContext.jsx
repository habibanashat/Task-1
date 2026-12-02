import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createSeedTasks } from "../utils/seedTasks";
import {
  applyTaskFilters,
  createTaskId,
  DEFAULT_FILTERS,
  getTaskStats,
} from "../utils/taskUtils";

export const TaskContext = createContext(null);

const STORAGE_KEY = "planora.tasks.v1";

function normalizeTask(task, index) {
  if (!task || typeof task !== "object" || !String(task.title || "").trim()) {
    return null;
  }
  const allowedStatuses = ["todo", "progress", "review", "done"];
  return {
    id: task.id || `restored-${index}-${createTaskId()}`,
    title: String(task.title).slice(0, 120),
    description: String(task.description || "").slice(0, 600),
    status: allowedStatuses.includes(task.status) ? task.status : "todo",
    priority: ["low", "medium", "high"].includes(task.priority)
      ? task.priority
      : "medium",
    dueDate: /^\d{4}-\d{2}-\d{2}$/.test(task.dueDate || "") ? task.dueDate : "",
    tags: Array.isArray(task.tags)
      ? task.tags.filter((tag) => typeof tag === "string" && tag.trim()).slice(0, 6)
      : [],
    assignee: task.assignee || "alex",
    createdAt: task.createdAt || new Date().toISOString(),
    completedAt: task.completedAt || null,
  };
}

function readStoredTasks() {
  if (typeof window === "undefined") return createSeedTasks();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return createSeedTasks();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return createSeedTasks();
    return parsed.map(normalizeTask).filter(Boolean);
  } catch (error) {
    console.warn("Planora could not restore the saved workspace.", error);
    return createSeedTasks();
  }
}

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState(readStoredTasks);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [taskModal, setTaskModal] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.warn("Planora could not save the workspace.", error);
    }
  }, [tasks]);

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const showToast = useCallback((message, tone = "success") => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ message, tone, id: Date.now() });
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const openCreateTask = useCallback((defaults = {}) => {
    setTaskModal({ mode: "create", task: null, defaults });
  }, []);

  const openEditTask = useCallback((task) => {
    setTaskModal({ mode: "edit", task, defaults: {} });
  }, []);

  const closeTaskModal = useCallback(() => setTaskModal(null), []);

  const openDeleteTask = useCallback((task) => setTaskToDelete(task), []);
  const closeDeleteTask = useCallback(() => setTaskToDelete(null), []);

  const saveTask = useCallback(
    (values) => {
      const editingId = taskModal?.task?.id;
      if (editingId) {
        setTasks((current) =>
          current.map((task) => {
            if (task.id !== editingId) return task;
            const becameDone = values.status === "done" && task.status !== "done";
            const leftDone = values.status !== "done" && task.status === "done";
            return {
              ...task,
              ...values,
              completedAt: becameDone
                ? new Date().toISOString()
                : leftDone
                  ? null
                  : task.completedAt,
            };
          }),
        );
        showToast("Task updated successfully");
      } else {
        const newTask = {
          ...values,
          id: createTaskId(),
          createdAt: new Date().toISOString(),
          completedAt: values.status === "done" ? new Date().toISOString() : null,
        };
        setTasks((current) => [newTask, ...current]);
        showToast("Task created successfully");
      }
      setTaskModal(null);
    },
    [showToast, taskModal],
  );

  const moveTask = useCallback(
    (taskId, nextStatus, beforeTaskId = null) => {
      const existing = tasks.find((task) => task.id === taskId);
      if (!existing) return;
      if (existing.status === nextStatus && !beforeTaskId) return;

      setTasks((current) => {
        const moving = current.find((task) => task.id === taskId);
        if (!moving) return current;
        const rest = current.filter((task) => task.id !== taskId);
        const updated = {
          ...moving,
          status: nextStatus,
          completedAt:
            nextStatus === "done"
              ? moving.completedAt || new Date().toISOString()
              : null,
        };
        if (!beforeTaskId) return [...rest, updated];
        const targetIndex = rest.findIndex((task) => task.id === beforeTaskId);
        if (targetIndex < 0) return [...rest, updated];
        return [
          ...rest.slice(0, targetIndex),
          updated,
          ...rest.slice(targetIndex),
        ];
      });

      if (existing.status !== nextStatus) {
        const label =
          nextStatus === "todo"
            ? "To Do"
            : nextStatus === "progress"
              ? "In Progress"
              : nextStatus === "review"
                ? "Review"
                : "Done";
        showToast(`Task moved to ${label}`);
      }
    },
    [showToast, tasks],
  );

  const completeDelete = useCallback(() => {
    if (!taskToDelete) return;
    setTasks((current) => current.filter((task) => task.id !== taskToDelete.id));
    setTaskToDelete(null);
    showToast("Task deleted");
  }, [showToast, taskToDelete]);

  const duplicateTask = useCallback(
    (taskId) => {
      const source = tasks.find((task) => task.id === taskId);
      if (!source) return;
      const copy = {
        ...source,
        id: createTaskId(),
        title: `${source.title} (copy)`,
        status: source.status === "done" ? "review" : source.status,
        createdAt: new Date().toISOString(),
        completedAt: null,
      };
      setTasks((current) => [copy, ...current]);
      showToast("Task duplicated");
    },
    [showToast, tasks],
  );

  const toggleComplete = useCallback(
    (taskId) => {
      setTasks((current) =>
        current.map((task) => {
          if (task.id !== taskId) return task;
          const completed = task.status !== "done";
          return {
            ...task,
            status: completed ? "done" : "todo",
            completedAt: completed ? new Date().toISOString() : null,
          };
        }),
      );
      showToast("Task status updated");
    },
    [showToast],
  );

  const resetWorkspace = useCallback(() => {
    setTasks(createSeedTasks());
    setFilters(DEFAULT_FILTERS);
    showToast("Demo workspace restored");
  }, [showToast]);

  const updateFilter = useCallback((name, value) => {
    setFilters((current) => ({ ...current, [name]: value }));
  }, []);

  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  const filteredTasks = useMemo(
    () => applyTaskFilters(tasks, filters),
    [tasks, filters],
  );
  const stats = useMemo(() => getTaskStats(tasks), [tasks]);

  const value = useMemo(
    () => ({
      tasks,
      filteredTasks,
      stats,
      filters,
      taskModal,
      taskToDelete,
      toast,
      saveTask,
      deleteTask: openDeleteTask,
      confirmDelete: completeDelete,
      cancelDelete: closeDeleteTask,
      openCreateTask,
      openEditTask,
      closeTaskModal,
      moveTask,
      duplicateTask,
      toggleComplete,
      updateFilter,
      resetFilters,
      resetWorkspace,
      showToast,
      dismissToast,
    }),
    [
      tasks,
      filteredTasks,
      stats,
      filters,
      taskModal,
      taskToDelete,
      toast,
      saveTask,
      openDeleteTask,
      completeDelete,
      closeDeleteTask,
      openCreateTask,
      openEditTask,
      closeTaskModal,
      moveTask,
      duplicateTask,
      toggleComplete,
      updateFilter,
      resetFilters,
      resetWorkspace,
      showToast,
      dismissToast,
    ],
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}
