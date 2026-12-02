import { PieChart } from "lucide-react";
import EmptyState from "../ui/EmptyState";
import { getTaskStats, STATUSES } from "../../utils/taskUtils";

export default function StatusDonut({ tasks }) {
  const stats = getTaskStats(tasks);
  const total = stats.total;
  const completionRate = stats.completionRate;

  let offset = 0;
  const segments = STATUSES.map((status) => {
    const count = stats[status.id] || 0;
    const percent = total ? (count / total) * 100 : 0;
    const segment = { ...status, count, percent, offset };
    offset += percent;
    return segment;
  });

  return (
    <div className="analytics-card donut-card">
      <div className="analytics-card-header">
        <div>
          <span className="card-eyebrow">Workflow</span>
          <h2>Status distribution</h2>
          <p>How work is spread across your stages.</p>
        </div>
      </div>

      {total === 0 ? (
        <EmptyState
          compact
          icon={PieChart}
          title="No status data yet"
          description="Add tasks to see your workflow mix."
        />
      ) : (
        <>
          <div className="donut-chart-wrap" aria-label={`${completionRate}% of all tasks complete`}>
            <svg viewBox="0 0 44 44" className="donut-chart" role="img">
              <circle
                cx="22"
                cy="22"
                r="16"
                fill="none"
                stroke="#eef0f5"
                strokeWidth="6"
              />
              {segments.map((segment) => (
                <circle
                  key={segment.id}
                  cx="22"
                  cy="22"
                  r="16"
                  fill="none"
                  stroke={segment.dot}
                  strokeWidth="6"
                  pathLength="100"
                  strokeDasharray={`${Math.max(segment.percent - 1.5, 0)} ${
                    100 - Math.max(segment.percent - 1.5, 0)
                  }`}
                  strokeDashoffset={-segment.offset}
                  strokeLinecap="round"
                  transform="rotate(-90 22 22)"
                />
              ))}
            </svg>
            <div className="donut-center">
              <strong>{completionRate}%</strong>
              <span>complete</span>
            </div>
          </div>

          <div className="donut-legend">
            {segments.map((segment) => (
              <div className="donut-legend-row" key={segment.id}>
                <span
                  className="legend-dot"
                  style={{ background: segment.dot }}
                />
                <span className="legend-label">{segment.label}</span>
                <span className="legend-count">{segment.count}</span>
                <span className="legend-percent">
                  {Math.round(segment.percent)}%
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
