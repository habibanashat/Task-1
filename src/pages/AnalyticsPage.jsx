import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Download,
  Layers,
  Plus,
  TrendingUp,
  Users,
} from "lucide-react";
import Avatar from "../components/ui/Avatar";
import StatCard from "../components/ui/StatCard";
import CompletionChart from "../components/charts/CompletionChart";
import StatusDonut from "../components/charts/StatusDonut";
import PriorityBars from "../components/charts/PriorityBars";
import { useTask } from "../hooks/useTask";
import { formatShortDate, getDueMeta } from "../utils/dateUtils";
import {
  exportTasksAsCsv,
  getDueDifference,
  isOverdue,
  MEMBERS,
} from "../utils/taskUtils";

export default function AnalyticsPage() {
  const { tasks, stats, updateFilter, openCreateTask, openEditTask, showToast } =
    useTask();
  const [range, setRange] = useState(7);
  const navigate = useNavigate();

  const dueThisWeek = useMemo(
    () =>
      tasks.filter((task) => {
        const diff = getDueDifference(task);
        return task.status !== "done" && diff !== null && diff >= 0 && diff <= 7;
      }).length,
    [tasks],
  );

  const overdueTasks = useMemo(
    () =>
      tasks
        .filter(isOverdue)
        .sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)))
        .slice(0, 3),
    [tasks],
  );

  const teamRows = useMemo(
    () =>
      MEMBERS.map((member) => {
        const assigned = tasks.filter((task) => task.assignee === member.id);
        const done = assigned.filter((task) => task.status === "done").length;
        const overdue = assigned.filter(isOverdue).length;
        return {
          ...member,
          total: assigned.length,
          done,
          overdue,
          open: assigned.length - done,
          completion: assigned.length
            ? Math.round((done / assigned.length) * 100)
            : 0,
        };
      }).sort((a, b) => b.open - a.open),
    [tasks],
  );

  const handleExport = () => {
    if (!tasks.length) {
      showToast("There is no workspace data to export", "info");
      return;
    }
    exportTasksAsCsv(tasks);
    showToast("Workspace report exported as CSV");
  };

  const filterByMember = (memberId) => {
    updateFilter("assignee", memberId);
    navigate("/tasks");
  };

  return (
    <div className="page analytics-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">
            <span className="live-indicator" />
            Workspace insights<span className="eyebrow-separator">·</span>
            Updated live
          </p>
          <h1>Analytics</h1>
          <p className="page-subtitle">
            Understand your team’s pace, workload, and delivery health.
          </p>
        </div>
        <div className="page-heading-actions">
          <button
            type="button"
            className="btn btn-light page-action-secondary"
            onClick={handleExport}
          >
            <Download size={16} />
            <span>Export report</span>
          </button>
          <button
            type="button"
            className="btn btn-primary page-action-primary"
            onClick={() => openCreateTask()}
          >
            <Plus size={17} strokeWidth={2.4} />
            New task
          </button>
        </div>
      </div>

      <div className="stat-grid stat-grid-four analytics-stat-grid">
        <StatCard
          icon={Layers}
          label="Workspace tasks"
          value={stats.total}
          meta={`${stats.todo} waiting to start`}
          accent="#5a5bd6"
          soft="#efefff"
        />
        <StatCard
          icon={TrendingUp}
          label="Completion rate"
          value={`${stats.completionRate}%`}
          meta={`${stats.done} tasks delivered`}
          accent="#0c8a64"
          soft="#eaf8f2"
        />
        <StatCard
          icon={CalendarClock}
          label="Due this week"
          value={dueThisWeek}
          meta={`${stats.dueSoon} due within 3 days`}
          accent="#b67808"
          soft="#fff6e6"
        />
        <StatCard
          icon={AlertTriangle}
          label="Overdue work"
          value={stats.overdue}
          meta={
            stats.overdue
              ? "Needs attention today"
              : "Everything is on schedule"
          }
          accent="#c84251"
          soft="#fff0f1"
        />
      </div>

      <div className="analytics-layout">
        <CompletionChart tasks={tasks} range={range} onRangeChange={setRange} />
        <StatusDonut tasks={tasks} />
        <PriorityBars tasks={tasks} />

        <div className="analytics-card team-card">
          <div className="analytics-card-header">
            <div>
              <span className="card-eyebrow">Capacity</span>
              <h2>Team workload</h2>
              <p>Open work and delivery pace by teammate.</p>
            </div>
            <span className="card-icon-soft">
              <Users size={17} />
            </span>
          </div>
          <div className="team-workload-list">
            {teamRows.map((member) => (
              <button
                type="button"
                className="team-workload-row"
                key={member.id}
                onClick={() => filterByMember(member.id)}
                title={`View ${member.name}'s tasks`}
              >
                <Avatar member={member} size={34} />
                <span className="team-member-info">
                  <strong>{member.name}</strong>
                  <small>{member.role}</small>
                </span>
                <span className="team-member-stats">
                  <strong>{member.open}</strong>
                  <small>open</small>
                </span>
                <span className="team-member-bar-wrap">
                  <span className="team-member-bar">
                    <span
                      style={{
                        width: `${member.completion}%`,
                        background:
                          member.overdue > 0 ? "#e28a95" : member.color,
                      }}
                    />
                  </span>
                  <span className="team-member-bar-label">
                    {member.done}/{member.total} done
                  </span>
                </span>
                <ArrowUpRight size={14} className="team-row-arrow" />
              </button>
            ))}
          </div>
          <div className="team-card-footer">
            <span>
              <Users size={13} />
              {MEMBERS.length} teammates contributing
            </span>
            <Link to="/tasks" className="text-link">
              View all tasks
              <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>

        <div className="analytics-card attention-card">
          <div className="analytics-card-header">
            <div>
              <span className="card-eyebrow">Risk</span>
              <h2>Needs attention</h2>
              <p>Past-due work with the nearest deadlines first.</p>
            </div>
            <span className="card-icon-soft is-danger">
              <AlertTriangle size={17} />
            </span>
          </div>
          {overdueTasks.length === 0 ? (
            <div className="attention-complete">
              <span className="attention-complete-icon">
                <CheckCircle2 size={22} />
              </span>
              <div>
                <strong>No overdue tasks</strong>
                <p>Everything is on schedule. Keep the momentum going.</p>
              </div>
            </div>
          ) : (
            <div className="attention-list">
              {overdueTasks.map((task) => {
                const meta = getDueMeta(task.dueDate, task.status);
                return (
                  <button
                    type="button"
                    className="attention-task"
                    key={task.id}
                    onClick={() => openEditTask(task)}
                  >
                    <span className="attention-priority-dot" />
                    <span className="attention-copy">
                      <strong>{task.title}</strong>
                      <small>
                        {meta.label} · due {formatShortDate(task.dueDate)}
                      </small>
                    </span>
                    <Avatar member={task.assignee} size={24} />
                  </button>
                );
              })}
            </div>
          )}
          <div className="attention-footer">
            <Link to="/" className="btn btn-light btn-sm">
              Review on board
              <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
