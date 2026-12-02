import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Plus,
} from "lucide-react";
import Modal from "../components/ui/Modal";
import Avatar from "../components/ui/Avatar";
import EmptyState from "../components/ui/EmptyState";
import { PriorityBadge, LabelChip } from "../components/ui/Badges";
import { useTask } from "../hooks/useTask";
import {
  addDaysISO,
  formatLongDate,
  formatMonthYear,
  formatShortDate,
  getCalendarDays,
  getDueMeta,
  isSameMonth,
  isToday,
  toISODate,
} from "../utils/dateUtils";
import { isOverdue, MEMBER_MAP, PRIORITY_MAP } from "../utils/taskUtils";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getCalendarTone(task) {
  if (task.status === "done") return "done";
  if (isOverdue(task)) return "overdue";
  const meta = getDueMeta(task.dueDate, task.status);
  if (meta.tone === "today" || meta.tone === "soon") return "soon";
  return "normal";
}

export default function CalendarPage() {
  const { tasks, openCreateTask, openEditTask } = useTask();
  const [month, setMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const [selectedDay, setSelectedDay] = useState(null);

  const tasksByDate = useMemo(() => {
    const map = new Map();
    tasks.forEach((task) => {
      if (!task.dueDate) return;
      map.set(task.dueDate, [...(map.get(task.dueDate) || []), task]);
    });
    return map;
  }, [tasks]);

  const calendarDays = useMemo(() => getCalendarDays(month), [month]);

  const monthTasks = useMemo(
    () =>
      tasks
        .filter((task) => {
          if (!task.dueDate) return false;
          const date = new Date(`${task.dueDate}T00:00:00`);
          return (
            date.getMonth() === month.getMonth() &&
            date.getFullYear() === month.getFullYear()
          );
        })
        .sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate))),
    [tasks, month],
  );

  const upcomingDeadlines = useMemo(
    () =>
      tasks
        .filter((task) => task.status !== "done" && task.dueDate)
        .sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)))
        .slice(0, 5),
    [tasks],
  );

  const selectedDayTasks = selectedDay
    ? tasksByDate.get(toISODate(selectedDay)) || []
    : [];

  const changeMonth = (direction) => {
    setMonth(
      (current) =>
        new Date(current.getFullYear(), current.getMonth() + direction, 1),
    );
  };

  const goToToday = () => {
    const now = new Date();
    setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
  };

  return (
    <div className="page calendar-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">
            <span className="live-indicator" />
            Deadline tracker<span className="eyebrow-separator">·</span>
            {monthTasks.length} this month
          </p>
          <h1>Calendar</h1>
          <p className="page-subtitle">
            See what’s due, spot busy days, and plan your team’s next stretch.
          </p>
        </div>
        <div className="page-heading-actions">
          <button type="button" className="btn btn-light page-action-secondary" onClick={goToToday}>
            <CalendarDays size={16} />
            <span>Today</span>
          </button>
          <button
            type="button"
            className="btn btn-primary page-action-primary"
            onClick={() => openCreateTask({ dueDate: toISODate(new Date()) })}
          >
            <Plus size={17} strokeWidth={2.4} />
            New task
          </button>
        </div>
      </div>

      <div className="calendar-layout">
        <div className="calendar-card">
          <div className="calendar-toolbar">
            <div>
              <h2>{formatMonthYear(month)}</h2>
              <p>
                {monthTasks.length
                  ? `${monthTasks.length} scheduled deadlines`
                  : "No deadlines scheduled yet"}
              </p>
            </div>
            <div className="month-nav">
              <button
                type="button"
                className="icon-button"
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
              >
                <ChevronLeft size={17} />
              </button>
              <button type="button" className="month-today-button" onClick={goToToday}>
                Today
              </button>
              <button
                type="button"
                className="icon-button"
                onClick={() => changeMonth(1)}
                aria-label="Next month"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>

          <div className="calendar-desktop-view">
            <div className="calendar-weekdays" aria-hidden="true">
              {WEEKDAYS.map((weekday) => (
                <span key={weekday}>{weekday}</span>
              ))}
            </div>
            <div className="calendar-grid">
              {calendarDays.map((date) => {
                const iso = toISODate(date);
                const dayTasks = tasksByDate.get(iso) || [];
                const outside = !isSameMonth(date, month);
                const today = isToday(date);
                return (
                  <div
                    key={iso}
                    className={`calendar-day ${outside ? "is-outside" : ""} ${
                      today ? "is-today" : ""
                    }`}
                  >
                    <div className="calendar-day-top">
                      <span className="calendar-day-number">{date.getDate()}</span>
                      {!outside ? (
                        <button
                          type="button"
                          className="calendar-day-add"
                          onClick={() => openCreateTask({ dueDate: iso })}
                          aria-label={`Add task due ${formatLongDate(date)}`}
                          title="Add task on this day"
                        >
                          <Plus size={13} />
                        </button>
                      ) : null}
                    </div>
                    <div className="calendar-day-tasks">
                      {dayTasks.slice(0, 3).map((task) => (
                        <button
                          type="button"
                          key={task.id}
                          className={`calendar-task tone-${getCalendarTone(task)}`}
                          onClick={() => openEditTask(task)}
                          title={`${task.title} · ${
                            PRIORITY_MAP[task.priority]?.label
                          } priority`}
                        >
                          <span
                            className="calendar-task-dot"
                            style={{ background: PRIORITY_MAP[task.priority]?.dot }}
                          />
                          <span>{task.title}</span>
                        </button>
                      ))}
                      {dayTasks.length > 3 ? (
                        <button
                          type="button"
                          className="calendar-more-tasks"
                          onClick={() => setSelectedDay(date)}
                        >
                          +{dayTasks.length - 3} more
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="calendar-mobile-agenda">
            <div className="calendar-agenda-heading">
              <span>Tasks due this month</span>
              <span>{monthTasks.length}</span>
            </div>
            {monthTasks.length === 0 ? (
              <EmptyState
                compact
                icon={CalendarDays}
                title="Nothing scheduled"
                description="Add a deadline to make this month feel lighter."
                action={
                  <button
                    type="button"
                    className="btn btn-light btn-sm"
                    onClick={() =>
                      openCreateTask({
                        dueDate: toISODate(month),
                      })
                    }
                  >
                    <Plus size={13} />
                    Add a task
                  </button>
                }
              />
            ) : (
              <div className="calendar-agenda-list">
                {monthTasks.map((task) => {
                  const meta = getDueMeta(task.dueDate, task.status);
                  return (
                    <button
                      type="button"
                      key={task.id}
                      className="agenda-task-row"
                      onClick={() => openEditTask(task)}
                    >
                      <span className="agenda-date-block">
                        <strong>
                          {new Date(`${task.dueDate}T00:00:00`).getDate()}
                        </strong>
                        <small>
                          {new Date(`${task.dueDate}T00:00:00`).toLocaleDateString(
                            "en-US",
                            { month: "short" },
                          )}
                        </small>
                      </span>
                      <span className="agenda-task-copy">
                        <strong>{task.title}</strong>
                        <small className={`tone-${meta.tone}`}>{meta.label}</small>
                      </span>
                      <Avatar member={task.assignee} size={25} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="calendar-footer">
            <span>Drag-free planning: click any day’s + to add a deadline.</span>
            <div className="calendar-legend">
              <span><i className="legend-dot is-overdue" />Overdue</span>
              <span><i className="legend-dot is-soon" />Due soon</span>
              <span><i className="legend-dot is-normal" />Upcoming</span>
              <span><i className="legend-dot is-done" />Done</span>
            </div>
          </div>
        </div>

        <aside className="calendar-side">
          <div className="side-card deadline-radar-card">
            <div className="side-card-heading">
              <div>
                <span className="card-eyebrow">Next up</span>
                <h2>Deadline radar</h2>
              </div>
              <span className="card-icon-soft">
                <Clock3 size={16} />
              </span>
            </div>
            {upcomingDeadlines.length === 0 ? (
              <EmptyState
                compact
                icon={CheckCheck}
                title="All clear"
                description="No open tasks with a deadline."
              />
            ) : (
              <div className="deadline-radar-list">
                {upcomingDeadlines.map((task) => {
                  const meta = getDueMeta(task.dueDate, task.status);
                  return (
                    <button
                      type="button"
                      key={task.id}
                      className="radar-task"
                      onClick={() => openEditTask(task)}
                    >
                      <span className={`radar-date tone-${meta.tone}`}>
                        {meta.tone === "overdue" ? (
                          <AlertTriangle size={13} />
                        ) : meta.tone === "done" ? (
                          <Check size={13} />
                        ) : (
                          <CalendarDays size={13} />
                        )}
                        {formatShortDate(task.dueDate)}
                      </span>
                      <strong>{task.title}</strong>
                      <span className="radar-task-footer">
                        <Avatar member={task.assignee} size={20} />
                        <span>{meta.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            <button
              type="button"
              className="side-card-action"
              onClick={() => openCreateTask({ dueDate: toISODate(new Date()) })}
            >
              <Plus size={14} />
              Plan something new
            </button>
          </div>

          <div className="side-card focus-card">
            <span className="focus-card-icon">
              <CalendarDays size={19} />
            </span>
            <h2>Keep the buffer</h2>
            <p>
              Aim to finish tasks one day before their deadline. That leaves room
              for review without the last-minute rush.
            </p>
            <button
              type="button"
              className="btn btn-light btn-sm"
              onClick={() => openCreateTask({ dueDate: addDaysISO(2) })}
            >
              <Plus size={13} />
              Add a task for this week
            </button>
          </div>
        </aside>
      </div>

      {selectedDay ? (
        <Modal
          onClose={() => setSelectedDay(null)}
          size="sm"
          labelledBy="day-tasks-title"
        >
          <div className="day-modal-heading">
            <span className="modal-heading-icon">
              <CalendarDays size={18} />
            </span>
            <div>
              <p className="modal-eyebrow">Day overview</p>
              <h2 id="day-tasks-title">{formatLongDate(selectedDay)}</h2>
            </div>
          </div>
          <div className="day-task-list">
            {selectedDayTasks.map((task) => (
              <div className="day-task-item" key={task.id}>
                <span
                  className="day-task-priority"
                  style={{ background: PRIORITY_MAP[task.priority]?.dot }}
                />
                <div>
                  <strong>{task.title}</strong>
                  <div className="day-task-meta">
                    <PriorityBadge priority={task.priority} />
                    {(task.tags || []).slice(0, 1).map((tag) => (
                      <LabelChip key={tag} name={tag} />
                    ))}
                  </div>
                </div>
                <Avatar member={task.assignee} size={24} />
                <button
                  type="button"
                  className="row-icon-button"
                  onClick={() => {
                    setSelectedDay(null);
                    openEditTask(task);
                  }}
                  aria-label={`Edit ${task.title}`}
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            ))}
          </div>
          <div className="confirm-dialog-actions">
            <button
              type="button"
              className="btn btn-light"
              onClick={() => setSelectedDay(null)}
            >
              Close
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                const iso = toISODate(selectedDay);
                setSelectedDay(null);
                openCreateTask({ dueDate: iso });
              }}
            >
              <Plus size={14} />
              Add task to this day
            </button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
