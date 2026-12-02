import { useRef, useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  Check,
  Copy,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import Avatar from "../ui/Avatar";
import { PriorityBadge, LabelChip } from "../ui/Badges";
import { useClickOutside } from "../../hooks/useClickOutside";
import { useTask } from "../../hooks/useTask";
import { getDueMeta } from "../../utils/dateUtils";
import { isOverdue, STATUSES } from "../../utils/taskUtils";

export default function TaskCard({
  task,
  isDragging = false,
  onDragStart,
  onDragEnd,
}) {
  const { openEditTask, duplicateTask, deleteTask, moveTask } = useTask();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  useClickOutside(menuRef, () => setMenuOpen(false), menuOpen);

  const dueMeta = getDueMeta(task.dueDate, task.status);
  const overdue = isOverdue(task);
  const isDone = task.status === "done";
  const visibleTags = (task.tags || []).slice(0, 2);
  const extraTags = Math.max(0, (task.tags || []).length - 2);

  /**
   * Stop the click at the menu boundary before closing it. Closing the menu
   * synchronously unmounts the wrapper, so propagation must be handled by the
   * button handler itself.
   */
  const runMenuAction = (event, action) => {
    event.preventDefault();
    event.stopPropagation();
    setMenuOpen(false);
    action();
  };

  const dueLabel = isDone
    ? "Completed"
    : dueMeta.tone === "normal"
      ? `Due ${dueMeta.short}`
      : dueMeta.label;

  return (
    <article
      className={`task-card priority-${task.priority} ${
        overdue ? "is-overdue" : ""
      } ${isDone ? "is-done" : ""} ${isDragging ? "is-dragging" : ""} ${
        menuOpen ? "is-menu-open" : ""
      }`}
      draggable
      onDragStart={(event) => {
        if (menuOpen) {
          event.preventDefault();
          return;
        }
        event.dataTransfer.setData("text/plain", task.id);
        event.dataTransfer.effectAllowed = "move";
        onDragStart?.(task.id);
      }}
      onDragEnd={onDragEnd}
      onClick={(event) => {
        if (event.target.closest?.(".task-card-menu")) return;
        openEditTask(task);
      }}
      onKeyDown={(event) => {
        if (
          event.target === event.currentTarget &&
          (event.key === "Enter" || event.key === " ")
        ) {
          event.preventDefault();
          openEditTask(task);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Open ${task.title}, ${isDone ? "completed" : dueLabel}`}
      title="Open task details"
    >
      <div className="task-card-top">
        <div className="task-card-badges">
          <PriorityBadge priority={task.priority} />
          {isDone ? (
            <span className="completed-pill">
              <Check size={11} strokeWidth={2.8} />
              Done
            </span>
          ) : null}
        </div>
        <div className="task-card-menu" ref={menuRef}>
          <button
            type="button"
            className={`card-menu-trigger ${menuOpen ? "is-active" : ""}`}
            onClick={(event) => {
              event.stopPropagation();
              setMenuOpen((open) => !open);
            }}
            onMouseDown={(event) => event.stopPropagation()}
            draggable={false}
            aria-label={`Actions for ${task.title}`}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
          >
            <MoreHorizontal size={17} />
          </button>
          {menuOpen ? (
            <div
              className="task-actions-menu"
              role="menu"
              onClick={(event) => event.stopPropagation()}
            >
              <p className="task-menu-label">Task actions</p>
              <button
                type="button"
                role="menuitem"
                onClick={(event) => runMenuAction(event, () => openEditTask(task))}
              >
                <Pencil size={14} />
                Edit task
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={(event) => runMenuAction(event, () => duplicateTask(task.id))}
              >
                <Copy size={14} />
                Duplicate
              </button>
              <div className="task-menu-divider" />
              <p className="task-menu-label">Move to</p>
              {STATUSES.map((status) => (
                <button
                  type="button"
                  role="menuitem"
                  key={status.id}
                  className={task.status === status.id ? "is-current" : ""}
                  onClick={(event) =>
                    runMenuAction(event, () => moveTask(task.id, status.id))
                  }
                >
                  <span
                    className="status-dot"
                    style={{ background: status.dot }}
                  />
                  {status.label}
                  {task.status === status.id ? (
                    <Check size={13} className="task-menu-check" />
                  ) : null}
                </button>
              ))}
              <div className="task-menu-divider" />
              <button
                type="button"
                role="menuitem"
                className="task-menu-danger"
                onClick={(event) => runMenuAction(event, () => deleteTask(task))}
              >
                <Trash2 size={14} />
                Delete task
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <h3 className="task-card-title">{task.title}</h3>
      {task.description ? (
        <p className="task-card-description">{task.description}</p>
      ) : null}

      {visibleTags.length ? (
        <div className="task-card-tags">
          {visibleTags.map((tag) => (
            <LabelChip key={tag} name={tag} />
          ))}
          {extraTags > 0 ? (
            <span className="more-labels">+{extraTags}</span>
          ) : null}
        </div>
      ) : null}

      {isDone ? (
        <div className="task-progress-line">
          <span style={{ width: "100%" }} />
        </div>
      ) : null}

      <div className="task-card-footer">
        <span
          className={`task-deadline tone-${isDone ? "done" : dueMeta.tone}`}
          title={dueLabel}
        >
          {overdue ? (
            <AlertTriangle size={12} />
          ) : isDone ? (
            <Check size={12} />
          ) : (
            <CalendarDays size={12} />
          )}
          {dueLabel}
        </span>
        <Avatar member={task.assignee} size={24} />
      </div>
    </article>
  );
}
