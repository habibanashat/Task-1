import { Activity } from "lucide-react";
import { PRIORITIES } from "../../utils/taskUtils";

export default function PriorityBars({ tasks }) {
  const counts = PRIORITIES.map((priority) => ({
    ...priority,
    count: tasks.filter(
      (task) => task.priority === priority.id && task.status !== "done",
    ).length,
  }));
  const maxCount = Math.max(...counts.map((item) => item.count), 1);
  const openTasks = counts.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="analytics-card priority-card">
      <div className="analytics-card-header">
        <div>
          <span className="card-eyebrow">Attention</span>
          <h2>Open work by priority</h2>
          <p>Active tasks, excluding completed work.</p>
        </div>
        <span className="card-icon-soft">
          <Activity size={17} />
        </span>
      </div>

      <div className="priority-bars">
        {counts.map((item) => (
          <div className="priority-bar-row" key={item.id}>
            <div className="priority-bar-heading">
              <span className="priority-bar-label">
                <span className="priority-dot" style={{ background: item.dot }} />
                {item.label}
              </span>
              <strong>{item.count}</strong>
            </div>
            <div className="priority-bar-track" aria-hidden="true">
              <span
                style={{
                  width: `${item.count ? Math.max(6, (item.count / maxCount) * 100) : 0}%`,
                  background: item.dot,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="priority-card-footer">
        <span>{openTasks} active tasks</span>
        <span>
          {counts.find((item) => item.id === "high")?.count || 0} high priority
        </span>
      </div>
    </div>
  );
}
