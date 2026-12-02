import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  CalendarDays,
  Check,
  Copy,
  Download,
  ListTodo,
  Pencil,
  Plus,
  SearchX,
  Trash2,
} from "lucide-react";
import Avatar from "../components/ui/Avatar";
import EmptyState from "../components/ui/EmptyState";
import FilterBar from "../components/board/FilterBar";
import { PriorityBadge, LabelChip } from "../components/ui/Badges";
import { useTask } from "../hooks/useTask";
import { formatShortDate, getDueMeta } from "../utils/dateUtils";
import {
  exportTasksAsCsv,
  isOverdue,
  MEMBER_MAP,
  STATUSES,
  STATUS_IDS,
} from "../utils/taskUtils";

export default function TasksPage() {
  const {
    filteredTasks,
    tasks,
    stats,
    filters,
    moveTask,
    toggleComplete,
    openCreateTask,
    openEditTask,
    deleteTask,
    duplicateTask,
    resetFilters,
    showToast,
  } = useTask();

  const orderedTasks = useMemo(() => {
    if (filters.sortBy !== "manual") return filteredTasks;
    return [...filteredTasks].sort(
      (a, b) => STATUS_IDS.indexOf(a.status) - STATUS_IDS.indexOf(b.status),
    );
  }, [filteredTasks, filters.sortBy]);

  const handleExport = () => {
    if (!orderedTasks.length) {
      showToast("There are no tasks to export", "info");
      return;
    }
    exportTasksAsCsv(orderedTasks);
    showToast("Task list exported as CSV");
  };

  return (
    <div className="page tasks-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">
            <span className="live-indicator" />
            Task library<span className="eyebrow-separator">·</span>
            {stats.total} total tasks
          </p>
          <h1>All tasks</h1>
          <p className="page-subtitle">
            Search, sort, and update every piece of work in one place.
          </p>
        </div>
        <div className="page-heading-actions">
          <Link to="/" className="btn btn-light page-action-secondary">
            <ListTodo size={16} />
            <span>Board view</span>
          </Link>
          <button
            type="button"
            className="btn btn-primary page-action-primary"
            onClick={() => openCreateTask()}
          >
            <Plus size={17} strokeWidth={2.4} />
            New task
          </button>
        </div>
      </div>

      <div className="task-summary-row" aria-label="Task summary">
        {STATUSES.map((status) => (
          <div className="task-summary-item" key={status.id}>
            <span className="status-dot" style={{ background: status.dot }} />
            <span>{status.label}</span>
            <strong>{stats[status.id]}</strong>
          </div>
        ))}
        <div className="task-summary-item is-danger">
          <AlertTriangle size={13} />
          <span>Overdue</span>
          <strong>{stats.overdue}</strong>
        </div>
      </div>

      <div className="tasks-table-card">
        <div className="tasks-table-header">
          <div>
            <h2>Task inventory</h2>
            <p>
              {stats.done} completed · {stats.overdue} overdue ·{" "}
              {stats.completionRate}% complete
            </p>
          </div>
          <button type="button" className="btn btn-light btn-sm" onClick={handleExport}>
            <Download size={14} />
            Export CSV
          </button>
        </div>

        <FilterBar showSearch showSort />

        {orderedTasks.length === 0 ? (
          <div className="tasks-empty-wrap">
            {tasks.length === 0 ? (
              <EmptyState
                icon={ListTodo}
                title="Your workspace is ready for its first task"
                description="Create a task to populate your board, calendar, and insights."
                action={
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => openCreateTask()}
                  >
                    <Plus size={14} />
                    Create your first task
                  </button>
                }
              />
            ) : (
              <EmptyState
                icon={SearchX}
                title="No tasks match these filters"
                description="Try a broader search or clear the active filters to see everything again."
                action={
                  <button
                    type="button"
                    className="btn btn-light btn-sm"
                    onClick={resetFilters}
                  >
                    Clear all filters
                  </button>
                }
              />
            )}
          </div>
        ) : (
          <>
            <div className="table-responsive app-table-wrap">
              <table className="table app-table align-middle mb-0">
                <thead>
                  <tr>
                    <th scope="col" className="check-column">
                      <span className="sr-only">Complete</span>
                    </th>
                    <th scope="col">Task</th>
                    <th scope="col" className="col-stage">
                      Stage
                    </th>
                    <th scope="col" className="col-priority">
                      Priority
                    </th>
                    <th scope="col">Deadline</th>
                    <th scope="col" className="col-assignee">
                      Owner
                    </th>
                    <th scope="col" className="actions-column">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {orderedTasks.map((task) => {
                    const due = getDueMeta(task.dueDate, task.status);
                    const overdue = isOverdue(task);
                    const done = task.status === "done";
                    return (
                      <tr key={task.id} className={overdue ? "is-overdue-row" : ""}>
                        <td>
                          <button
                            type="button"
                            className={`task-check ${done ? "is-checked" : ""}`}
                            onClick={() => toggleComplete(task.id)}
                            aria-label={
                              done
                                ? `Mark ${task.title} as not complete`
                                : `Mark ${task.title} as complete`
                            }
                            aria-pressed={done}
                          >
                            {done ? <Check size={12} strokeWidth={3} /> : null}
                          </button>
                        </td>
                        <td>
                          <div className="table-task-cell">
                            <button
                              type="button"
                              className={`table-task-title ${done ? "is-done" : ""}`}
                              onClick={() => openEditTask(task)}
                            >
                              {task.title}
                            </button>
                            <div className="table-task-meta">
                              {(task.tags || []).slice(0, 2).map((tag) => (
                                <LabelChip key={tag} name={tag} />
                              ))}
                              {task.description ? (
                                <span className="table-task-description">
                                  {task.description}
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </td>
                        <td className="col-stage">
                          <select
                            className={`inline-status-select status-${task.status}`}
                            value={task.status}
                            onChange={(event) => moveTask(task.id, event.target.value)}
                            aria-label={`Change stage for ${task.title}`}
                          >
                            {STATUSES.map((status) => (
                              <option key={status.id} value={status.id}>
                                {status.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="col-priority">
                          <PriorityBadge priority={task.priority} />
                        </td>
                        <td>
                          <div className={`table-deadline tone-${done ? "done" : due.tone}`}>
                            <span className="table-deadline-main">
                              {overdue ? (
                                <AlertTriangle size={12} />
                              ) : (
                                <CalendarDays size={12} />
                              )}
                              {task.dueDate ? formatShortDate(task.dueDate) : "No date"}
                            </span>
                            <span className="table-deadline-sub">
                              {done
                                ? "Completed"
                                : due.tone === "normal"
                                  ? "Upcoming"
                                  : due.label}
                            </span>
                          </div>
                        </td>
                        <td className="col-assignee">
                          <div className="table-assignee">
                            <Avatar member={task.assignee} size={25} />
                            <span>{MEMBER_MAP[task.assignee]?.name || "Unassigned"}</span>
                          </div>
                        </td>
                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="row-icon-button"
                              onClick={() => openEditTask(task)}
                              aria-label={`Edit ${task.title}`}
                              title="Edit task"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              className="row-icon-button row-icon-desktop"
                              onClick={() => duplicateTask(task.id)}
                              aria-label={`Duplicate ${task.title}`}
                              title="Duplicate task"
                            >
                              <Copy size={14} />
                            </button>
                            <button
                              type="button"
                              className="row-icon-button row-icon-danger"
                              onClick={() => deleteTask(task)}
                              aria-label={`Delete ${task.title}`}
                              title="Delete task"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="tasks-table-footer">
              <span>
                Showing <strong>{orderedTasks.length}</strong> of{" "}
                <strong>{tasks.length}</strong> tasks
              </span>
              <span className="footer-status-note">
                <Check size={13} />
                Changes save automatically to this browser
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
