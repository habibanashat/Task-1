import { useState } from "react";
import KanbanColumn from "./KanbanColumn";
import { useTaskGroups } from "../../hooks/useTask";
import { STATUSES } from "../../utils/taskUtils";

export default function KanbanBoard() {
  const groups = useTaskGroups();
  const [draggedTaskId, setDraggedTaskId] = useState(null);

  return (
    <div className={`kanban-grid ${draggedTaskId ? "is-dragging-task" : ""}`}>
      {STATUSES.map((status) => (
        <KanbanColumn
          key={status.id}
          status={status}
          tasks={groups[status.id] || []}
          draggedTaskId={draggedTaskId}
          onDragStateChange={setDraggedTaskId}
        />
      ))}
    </div>
  );
}
