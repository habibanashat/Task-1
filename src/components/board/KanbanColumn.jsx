import { useState } from "react";
import { CircleDashed, Plus } from "lucide-react";
import TaskCard from "../tasks/TaskCard";
import EmptyState from "../ui/EmptyState";
import { useTask } from "../../hooks/useTask";

export default function KanbanColumn({
  status,
  tasks,
  draggedTaskId,
  onDragStateChange,
}) {
  const { moveTask, openCreateTask } = useTask();
  const [dragOver, setDragOver] = useState(false);
  const [dropTargetId, setDropTargetId] = useState(null);

  const handleDrop = (event) => {
    event.preventDefault();
    const taskId = event.dataTransfer.getData("text/plain") || draggedTaskId;
    setDragOver(false);
    setDropTargetId(null);
    if (taskId) moveTask(taskId, status.id);
    onDragStateChange?.(null);
  };

  return (
    <section
      className={`kanban-column ${dragOver ? "is-drag-over" : ""}`}
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        if (!dragOver) setDragOver(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setDragOver(false);
          setDropTargetId(null);
        }
      }}
      onDrop={handleDrop}
      aria-label={`${status.label} column, ${tasks.length} tasks`}
    >
      <div className="kanban-column-header">
        <div className="column-title-wrap">
          <span
            className="column-status-dot"
            style={{ background: status.dot }}
            aria-hidden="true"
          />
          <h2>{status.label}</h2>
          <span className="column-count">{tasks.length}</span>
        </div>
        <button
          type="button"
          className="column-add-button"
          onClick={() => openCreateTask({ status: status.id })}
          aria-label={`Add a task to ${status.label}`}
          title={`Add a task to ${status.label}`}
        >
          <Plus size={16} />
        </button>
      </div>

      <div className="kanban-card-list">
        {tasks.map((task) => (
          <div
            key={task.id}
            className={`kanban-drop-slot ${
              dropTargetId === task.id ? "is-drop-target" : ""
            }`}
            onDragOver={(event) => {
              event.preventDefault();
              event.stopPropagation();
              if (dropTargetId !== task.id) setDropTargetId(task.id);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setDropTargetId((current) =>
                  current === task.id ? null : current,
                );
              }
            }}
            onDrop={(event) => {
              event.preventDefault();
              event.stopPropagation();
              const taskId =
                event.dataTransfer.getData("text/plain") || draggedTaskId;
              setDropTargetId(null);
              setDragOver(false);
              if (taskId && taskId !== task.id) {
                moveTask(taskId, status.id, task.id);
              }
              onDragStateChange?.(null);
            }}
          >
            <TaskCard
              task={task}
              isDragging={draggedTaskId === task.id}
              onDragStart={(taskId) => onDragStateChange?.(taskId)}
              onDragEnd={() => onDragStateChange?.(null)}
            />
          </div>
        ))}

        {tasks.length === 0 ? (
          <EmptyState
            compact
            icon={CircleDashed}
            title="No tasks here"
            description="Add work or drag a task into this stage."
            action={
              <button
                type="button"
                className="btn btn-light btn-sm empty-state-action"
                onClick={() => openCreateTask({ status: status.id })}
              >
                <Plus size={14} />
                Add task
              </button>
            }
          />
        ) : (
          <button
            type="button"
            className="add-task-inline"
            onClick={() => openCreateTask({ status: status.id })}
          >
            <Plus size={14} />
            Add a task
          </button>
        )}
      </div>
    </section>
  );
}
