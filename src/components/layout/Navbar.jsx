import { useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  CalendarClock,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  Menu,
  Plus,
  RotateCcw,
  Search,
  UserRound,
  X,
} from "lucide-react";
import Avatar from "../ui/Avatar";
import { useClickOutside } from "../../hooks/useClickOutside";
import { useTask } from "../../hooks/useTask";
import { getDueMeta } from "../../utils/dateUtils";
import { getDueDifference, isOverdue, MEMBER_MAP } from "../../utils/taskUtils";

const PAGE_TITLES = {
  "/": "Dashboard",
  "/tasks": "My tasks",
  "/calendar": "Calendar",
  "/analytics": "Analytics",
};

export default function Navbar({ onOpenSidebar, searchInputRef }) {
  const { tasks, filters, updateFilter, openCreateTask, openEditTask, resetWorkspace, stats } =
    useTask();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsRead, setNotificationsRead] = useState(false);
  const notificationsRef = useRef(null);
  const profileRef = useRef(null);

  useClickOutside(
    notificationsRef,
    () => setNotificationsOpen(false),
    notificationsOpen,
  );
  useClickOutside(profileRef, () => setProfileOpen(false), profileOpen);

  const alerts = useMemo(
    () =>
      tasks
        .filter(
          (task) =>
            isOverdue(task) ||
            (task.status !== "done" &&
              getDueDifference(task) !== null &&
              getDueDifference(task) >= 0 &&
              getDueDifference(task) <= 3),
        )
        .sort((a, b) => {
          if (isOverdue(a) !== isOverdue(b)) return isOverdue(a) ? -1 : 1;
          return String(a.dueDate).localeCompare(String(b.dueDate));
        })
        .slice(0, 4),
    [tasks],
  );

  const unreadCount = notificationsRead ? 0 : stats.overdue + stats.dueSoon;

  const handleSearchChange = (value) => {
    updateFilter("search", value);
    if (pathname !== "/" && pathname !== "/tasks") {
      navigate("/tasks");
    }
  };

  const goToTask = (task) => {
    openEditTask(task);
    setNotificationsOpen(false);
  };

  const profileAction = (action) => {
    setProfileOpen(false);
    action();
  };

  return (
    <header className="app-topbar">
      <div className="topbar-inner">
        <div className="topbar-left">
          <button
            type="button"
            className="icon-button menu-toggle"
            onClick={onOpenSidebar}
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>
          <div className="topbar-breadcrumb">
            <span className="breadcrumb-muted">Workspace</span>
            <ChevronRight size={13} className="breadcrumb-separator" />
            <strong>{PAGE_TITLES[pathname] || "Page"}</strong>
          </div>
        </div>

        <form
          className="global-search"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            if (pathname !== "/" && pathname !== "/tasks") navigate("/tasks");
          }}
        >
          <Search size={16} className="global-search-icon" aria-hidden="true" />
          <input
            id="global-search"
            ref={searchInputRef}
            type="search"
            value={filters.search}
            onChange={(event) => handleSearchChange(event.target.value)}
            placeholder="Search tasks, labels, people..."
            aria-label="Search tasks across the workspace"
            autoComplete="off"
          />
          {filters.search ? (
            <button
              type="button"
              className="search-clear-button"
              onClick={() => updateFilter("search", "")}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          ) : (
            <kbd className="search-shortcut">⌘ K</kbd>
          )}
        </form>

        <div className="topbar-actions">
          <button
            type="button"
            className="btn btn-primary topbar-create-button"
            onClick={() => openCreateTask()}
          >
            <Plus size={16} strokeWidth={2.5} />
            <span>New task</span>
          </button>

          <div className="topbar-popover-anchor" ref={notificationsRef}>
            <button
              type="button"
              className={`icon-button notification-button ${
                notificationsOpen ? "is-active" : ""
              }`}
              onClick={() => {
                setNotificationsOpen((open) => !open);
                setProfileOpen(false);
              }}
              aria-label={`Notifications, ${unreadCount} unread`}
              aria-expanded={notificationsOpen}
            >
              <Bell size={18} />
              {unreadCount > 0 ? (
                <span className="notification-badge">{unreadCount}</span>
              ) : null}
            </button>
            {notificationsOpen ? (
              <div className="topbar-popover notifications-popover">
                <div className="popover-header">
                  <div>
                    <strong>Notifications</strong>
                    <span>{alerts.length} deadline updates</span>
                  </div>
                  <button
                    type="button"
                    className="text-action"
                    onClick={() => setNotificationsRead(true)}
                    disabled={alerts.length === 0 || notificationsRead}
                  >
                    <CheckCheck size={14} />
                    Mark read
                  </button>
                </div>
                <div className="notification-list">
                  {alerts.length === 0 ? (
                    <div className="popover-empty">
                      <span className="popover-empty-icon">
                        <CheckCheck size={19} />
                      </span>
                      <strong>You're all caught up</strong>
                      <p>No overdue or upcoming deadlines.</p>
                    </div>
                  ) : (
                    alerts.map((task) => {
                      const meta = getDueMeta(task.dueDate, task.status);
                      const overdue = isOverdue(task);
                      return (
                        <button
                          type="button"
                          className="notification-item"
                          key={task.id}
                          onClick={() => goToTask(task)}
                        >
                          <span
                            className={`notification-item-icon ${
                              overdue ? "is-overdue" : "is-soon"
                            }`}
                          >
                            {overdue ? (
                              <AlertTriangle size={15} />
                            ) : (
                              <CalendarClock size={15} />
                            )}
                          </span>
                          <span className="notification-item-copy">
                            <strong>{task.title}</strong>
                            <small className={overdue ? "text-danger-soft" : ""}>
                              {meta.label}
                            </small>
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
                <div className="popover-footer">
                  <Link
                    to="/calendar"
                    onClick={() => setNotificationsOpen(false)}
                    className="popover-footer-link"
                  >
                    Open deadline calendar
                    <ChevronRight size={14} />
                  </Link>
                </div>
              </div>
            ) : null}
          </div>

          <div className="topbar-popover-anchor" ref={profileRef}>
            <button
              type="button"
              className={`profile-trigger ${profileOpen ? "is-active" : ""}`}
              onClick={() => {
                setProfileOpen((open) => !open);
                setNotificationsOpen(false);
              }}
              aria-expanded={profileOpen}
              aria-label="Open profile menu"
            >
              <Avatar member={MEMBER_MAP.alex} size={31} showRing />
              <ChevronDown size={13} className="profile-chevron" />
            </button>
            {profileOpen ? (
              <div className="topbar-popover profile-popover" role="menu">
                <div className="profile-popover-heading">
                  <Avatar member={MEMBER_MAP.alex} size={38} />
                  <div>
                    <strong>Alex Morgan</strong>
                    <small>alex@planora.app</small>
                  </div>
                </div>
                <div className="profile-menu-list">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() =>
                      profileAction(() => {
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
                    onClick={() => profileAction(() => navigate("/analytics"))}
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
                      profileAction(() => {
                        resetWorkspace();
                        navigate("/");
                      })
                    }
                  >
                    <RotateCcw size={15} />
                    Restore demo data
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
