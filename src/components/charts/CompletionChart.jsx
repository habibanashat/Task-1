import { useMemo } from "react";
import { BarChart3 } from "lucide-react";
import EmptyState from "../ui/EmptyState";
import {
  addDays,
  differenceInCalendarDays,
  formatShortDate,
  parseLocalDate,
  toISODate,
} from "../../utils/dateUtils";

const PERIOD_OPTIONS = [
  { value: 7, label: "7 days" },
  { value: 14, label: "14 days" },
  { value: 30, label: "30 days" },
];

export default function CompletionChart({ tasks, range, onRangeChange }) {
  const data = useMemo(() => {
    const today = new Date();
    const days = Array.from({ length: range }, (_, index) => {
      const date = addDays(today, index - (range - 1));
      return {
        date,
        iso: toISODate(date),
        label: date.toLocaleDateString("en-US", { weekday: "short" }),
        shortLabel: formatShortDate(date),
        value: 0,
      };
    });
    const lookup = Object.fromEntries(days.map((day) => [day.iso, day]));
    tasks.forEach((task) => {
      if (!task.completedAt) return;
      const completed = parseLocalDate(task.completedAt);
      if (!completed) return;
      const diff = differenceInCalendarDays(completed, new Date());
      if (diff === null || diff < 0 || diff >= range) return;
      const item = lookup[toISODate(completed)];
      if (item) item.value += 1;
    });
    return days;
  }, [tasks, range]);

  const maxValue = Math.max(...data.map((day) => day.value), 1);
  const totalCompleted = data.reduce((sum, day) => sum + day.value, 0);
  const labelStep = range <= 7 ? 1 : range <= 14 ? 2 : 5;

  return (
    <div className="analytics-card completion-card">
      <div className="analytics-card-header">
        <div>
          <span className="card-eyebrow">Throughput</span>
          <h2>Completion trend</h2>
          <p>Tasks your team closed over the selected period.</p>
        </div>
        <div className="range-toggle" role="group" aria-label="Chart date range">
          {PERIOD_OPTIONS.map((option) => (
            <button
              type="button"
              key={option.value}
              className={range === option.value ? "is-active" : ""}
              onClick={() => onRangeChange(option.value)}
              aria-pressed={range === option.value}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="chart-summary">
        <strong>{totalCompleted}</strong>
        <span>
          tasks completed
          <small> in the last {range} days</small>
        </span>
        <span className="chart-summary-badge">
          {data[data.length - 1]?.value || 0} today
        </span>
      </div>

      {totalCompleted === 0 ? (
        <div className="chart-empty">
          <EmptyState
            compact
            icon={BarChart3}
            title="No completed tasks in this period"
            description="Complete a task to start building your throughput trend."
          />
        </div>
      ) : (
        <div className="bar-chart" aria-label={`${totalCompleted} tasks completed in the selected period`}>
          <div className="bar-chart-grid" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="bar-chart-bars">
            {data.map((day, index) => (
              <div className="bar-chart-column" key={day.iso}>
                <div className="bar-chart-bar-area">
                  {day.value > 0 ? (
                    <span className="bar-value">{day.value}</span>
                  ) : null}
                  <span
                    className={`bar-chart-bar ${day.value > 0 ? "has-value" : ""}`}
                    style={{
                      height: day.value
                        ? `${Math.max(9, (day.value / maxValue) * 100)}%`
                        : "3px",
                    }}
                    title={`${day.shortLabel}: ${day.value} completed`}
                  />
                </div>
                <span
                  className={`bar-chart-label ${
                    index % labelStep === 0 || index === data.length - 1
                      ? ""
                      : "is-muted"
                  }`}
                >
                  {range <= 7 ? day.label : day.shortLabel}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
