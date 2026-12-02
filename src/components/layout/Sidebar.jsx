import { useMemo, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  CheckCheck,
  ChevronDown,
  LayoutDashboard,
  ListTodo,
  Plus,
  RotateCcw,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import Avatar from "../ui/Avatar";
import { useClickOutside } from "../../hooks/useClickOutside";
import { useTask } from "../../hooks/useTask";
import { LABELS, MEMBER_MAP } from "../../utils/taskUtils";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/tasks", label: "My tasks", icon: ListTodo },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
];

export default function Sidebar({ isOpen = false, onClose = () => {} }) {
  const { tasks, stats, filters, updateFilter, openCreateTask, resetWorkspace } =
    useTask();
  const navigate = useNavigate();
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);
  useClickOutside(accountRef, () => setAccountOpen(false), accountOpen);

  const labelCounts = useMemo(
    () =>
      LABELS.reduce((counts, label) => {
        counts[label.name] = tasks.filter((task) =>
          task.tags?.includes(label.name),
        ).length;
        return counts;
      }, {}),
    [tasks],
  );

  const handleLabelClick = (label) => {
    updateFilter("label", filters.label === label ? "all" : label);
    navigate("/");
    onClose();
  };

  const handleAccountAction = (action) => {
    setAccountOpen(false);
    action();
    onClose();
  };

  return (
    <aside className={`app-sidebar ${isOpen ? "is-open" : ""}`} aria-label="Main navigation">
      <div className="sidebar-brand-row">
        <NavLink to="/" className="brand" onClick={onClose} aria-label="Planora dashboard">
          <span className="brand-mark">
            <CheckCheck size={19} strokeWidth={2.6} aria-hidden="true" />
          </span>
          <span className="brand-wordmark">
            planora<span className="brand-dot">.</span>
          </span>
        </NavLink>
        <button
          type="button"
          className="icon-button sidebar-close-button"
          onClick={onClose}
          aria-label="Close navigation"
        >
          <X size={18} />
        </button>
      </div>

      <div className="workspace-switcher">
        <span className="workspace-avatar">P</span>
        <span className="workspace-info">
          <strong>Product team</strong>
          <small>Design workspace</small>
        </span>
        <span className="workspace-status-dot" title="Workspace synced locally" />
      </div>

      <div className="sidebar-scroll-area">
        <nav className="sidebar-nav" aria-label="Workspace pages">
          <p className="sidebar-section-label">Workspace</p>
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar-nav-link ${isActive ? "is-active" : ""}`
              }
            >
              <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
              <span>{label}</span>
              {label === "My tasks" ? (
                <span className="sidebar-count">{stats.total}</span>
              ) : null}
              {label === "Dashboard" && stats.overdue > 0 ? (
                <span className="sidebar-alert-dot" aria-label={`${stats.overdue} overdue`} />
              ) : null}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-section">
          <div className="sidebar-section-heading">
            <p className="sidebar-section-label">Labels</p>
            <button
              type="button"
              className="sidebar-add-button"
              onClick={() => {
                onClose();
                openCreateTask();
              }}
              aria-label="Create a new task"
              title="Create a new task"
            >
              <Plus size={14} />
            </button>
          </div>
          <div className="sidebar-labels">
            {LABELS.slice(0, 5).map((label) => (
              <button
                type="button"
                key={label.name}
                className={`sidebar-label ${
                  filters.label === label.name ? "is-active" : ""
                }`}
                onClick={() => handleLabelClick(label.name)}
                aria-pressed={filters.label === label.name}
              >
                <span
                  className="sidebar-label-dot"
                  style={{ background: label.color }}
                />
                <span>{label.name}</span>
                <span className="sidebar-label-count">
                  {labelCounts[label.name] || 0}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="sidebar-footer">
        <div className="sprint-card">
          <div className="sprint-card-heading">
            <span className="sprint-icon">
              <Sparkles size={14} />
            </span>
            <span>Sprint progress</span>
            <strong>{stats.completionRate}%</strong>
          </div>
          <p>
            {stats.done} of {stats.total} tasks completed
          </p>
          <div className="sprint-progress" aria-hidden="true">
            <span style={{ width: `${stats.completionRate}%` }} />
          </div>
          <NavLink to="/analytics" className="sprint-link" onClick={onClose}>
            View insights
            <ArrowUpRight size={13} />
          </NavLink>
        </div>

        <div className="sidebar-account" ref={accountRef}>
          <button
            type="button"
            className="sidebar-account-button"
            onClick={() => setAccountOpen((open) => !open)}
            aria-expanded={accountOpen}
            aria-haspopup="menu"
          >
            <Avatar member={MEMBER_MAP.alex} size={33} />
            <span className="sidebar-account-copy">
              <strong>Alex Morgan</strong>
              <small>Product workspace</small>
            </span>
            <ChevronDown size={15} className="sidebar-chevron" />
          </button>
          {accountOpen ? (
            <div className="sidebar-account-menu" role="menu">
              <button
                type="button"
                role="menuitem"
                onClick={() =>
                  handleAccountAction(() => {
                    updateFilter("assignee", "alex");
                    navigate("/tasks");
                  })
                }
              >
                <UserRound size={15} />
                My assigned tasks
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() =>
                  handleAccountAction(() => navigate("/analytics"))
                }
              >
                <BarChart3 size={15} />
                Workspace analytics
              </button>
              <div className="account-menu-divider" />
              <button
                type="button"
                role="menuitem"
                className="account-menu-danger"
                onClick={() =>
                  handleAccountAction(() => {
                    resetWorkspace();
                    navigate("/");
                  })
                }
              >
                <RotateCcw size={15} />
                Restore demo workspace
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
