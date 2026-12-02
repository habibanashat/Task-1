import { PRIORITY_MAP, STATUS_MAP, getLabelMeta } from "../../utils/taskUtils";

export function PriorityBadge({ priority = "medium", dotOnly = false }) {
  const meta = PRIORITY_MAP[priority] || PRIORITY_MAP.medium;
  if (dotOnly) {
    return (
      <span
        className="priority-dot"
        style={{ background: meta.dot }}
        title={`${meta.label} priority`}
        aria-label={`${meta.label} priority`}
      />
    );
  }
  return (
    <span
      className="priority-badge"
      style={{ "--badge-color": meta.color, "--badge-bg": meta.bg }}
    >
      <span className="priority-dot" style={{ background: meta.dot }} />
      {meta.label}
    </span>
  );
}

export function StatusBadge({ status = "todo" }) {
  const meta = STATUS_MAP[status] || STATUS_MAP.todo;
  return (
    <span
      className="status-badge"
      style={{ "--status-color": meta.color, "--status-bg": meta.soft }}
    >
      <span className="status-dot" style={{ background: meta.dot }} />
      {meta.label}
    </span>
  );
}

export function LabelChip({ name, className = "" }) {
  const meta = getLabelMeta(name);
  return (
    <span
      className={`label-chip ${className}`}
      style={{ "--label-color": meta.color, "--label-bg": meta.bg }}
    >
      {name}
    </span>
  );
}

export function DeadlineBadge({ tone = "normal", label, icon: Icon }) {
  return (
    <span className={`deadline-badge deadline-${tone}`}>
      {Icon ? <Icon size={11} strokeWidth={2.1} aria-hidden="true" /> : null}
      {label}
    </span>
  );
}
