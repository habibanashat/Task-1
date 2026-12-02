import { useContext, useMemo } from "react";
import { TaskContext } from "../context/TaskContext";
import { groupTasksByStatus } from "../utils/taskUtils";

export function useTask() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error("useTask must be used inside a TaskProvider.");
  }
  return context;
}

/** Selector hook so board and task pages only derive what they render. */
export function useFilteredTasks() {
  const { filteredTasks } = useTask();
  return filteredTasks;
}

/** Stable grouping for the four workflow columns. */
export function useTaskGroups() {
  const { filteredTasks } = useTask();
  return useMemo(() => groupTasksByStatus(filteredTasks), [filteredTasks]);
}
