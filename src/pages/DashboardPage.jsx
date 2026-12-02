import { useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CircleDashed,
  Eye,
  Layers,
  ListChecks,
  Plus,
  Timer,
} from "lucide-react";
import KanbanBoard from "../components/board/KanbanBoard";
import FilterBar from "../components/board/FilterBar";
import StatCard from "../components/ui/StatCard";
import { useTask } from "../hooks/useTask";
import { formatHeaderDate } from "../utils/dateUtils";
import { isOverdue } from "../utils/taskUtils";

export default function DashboardPage() {
  const { stats, tasks, updateFilter, openCreateTask } = useTask();
  const boardSectionRef = useRef(null);

  const activeOverdue = useMemo(() => tasks.filter(isOverdue), [tasks]);
  const firstOverdue = activeOverdue[0];

  const reviewOverdue = () => {
    updateFilter("timeline", "overdue");
    boardSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="page dashboard-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">
            <span className="live-indicator" />
            Product workspace
            <span className="eyebrow-separator">·</span>
            {formatHeaderDate(new Date())}
          </p>
          <h1>My tasks</h1>
          <p className="page-subtitle">
            Keep the team moving. Drag tasks across the board as work progresses.
          </p>
        </div>
        <div className="page-heading-actions">
          <Link to="/tasks" className="btn btn-light page-action-secondary">
            <ListChecks size={16} />
            <span>List view</span>
          </Link>
          <button
            type="button"
            className="btn btn-primary page-action-primary"
            onClick={() => openCreateTask()}
          >
            <Plus size={17} strokeWidth={2.4} />
            <span>New task</span>
          </button>
        </div>
      </div>

      {stats.overdue > 0 ? (
        <div className="overdue-alert" role="alert">
          <span className="overdue-alert-icon">
            <AlertTriangle size={19} strokeWidth={2.1} />
          </span>
          <div className="overdue-alert-copy">
            <strong>
              {stats.overdue} {stats.overdue === 1 ? "task needs" : "tasks need"}{" "}
              your attention
            </strong>
            <p>
              {firstOverdue
                ? `“${firstOverdue.title}” is past its deadline. Rebalance the work or update the date.`
                : "Review tasks that are past due."}
            </p>
          </div>
          <button type="button" className="overdue-alert-action" onClick={reviewOverdue}>
            Review overdue
            <ArrowRight size={14} />
          </button>
        </div>
      ) : null}

      <div className="stat-grid stat-grid-six">
        <StatCard
          icon={Layers}
          label="Total tasks"
          value={stats.total}
          meta="Across this workspace"
          accent="#5a5bd6"
          soft="#efefff"
        />
        <StatCard
          icon={CircleDashed}
          label="To Do"
          value={stats.todo}
          meta="Ready to be picked up"
          accent="#69748a"
          soft="#f1f3f7"
        />
        <StatCard
          icon={Timer}
          label="In Progress"
          value={stats.progress}
          meta="Actively moving"
          accent="#2563b5"
          soft="#edf5ff"
        />
        <StatCard
          icon={Eye}
          label="Review"
          value={stats.review}
          meta="Awaiting feedback"
          accent="#b67808"
          soft="#fff6e6"
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed"
          value={stats.done}
          meta={`${stats.completionRate}% completion rate`}
          accent="#0c8a64"
          soft="#eaf8f2"
        />
        <StatCard
          icon={AlertTriangle}
          label="Overdue"
          value={stats.overdue}
          meta={`${stats.dueSoon} due in the next 3 days`}
          accent="#c84251"
          soft="#fff0f1"
        />
      </div>

      <div className="board-section" id="board-section" ref={boardSectionRef}>
        <div className="section-heading-row">
          <div>
            <div className="section-heading-title">
              <h2>Project board</h2>
              <span className="section-badge">{stats.total} tasks</span>
            </div>
            <p>Drag and drop cards between stages, or open a card to edit it.</p>
          </div>
          <div className="board-view-switch" aria-label="View options">
            <span className="view-switch-option is-active">
              <Layers size={14} />
              Board
            </span>
            <Link to="/tasks" className="view-switch-option">
              <ListChecks size={14} />
              List
            </Link>
          </div>
        </div>

        <FilterBar />
        <KanbanBoard />
      </div>
    </div>
  );
}
