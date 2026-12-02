import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import TaskFormModal from "../tasks/TaskFormModal";
import ConfirmDeleteModal from "../tasks/ConfirmDeleteModal";
import Toast from "../ui/Toast";
import { useTask } from "../../hooks/useTask";

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const searchInputRef = useRef(null);
  const { pathname } = useLocation();
  const { openCreateTask, taskModal, taskToDelete } = useTask();

  useEffect(() => {
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  useEffect(() => {
    const handleShortcut = (event) => {
      const target = event.target;
      const typing =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }

      if (event.key === "Escape") setSidebarOpen(false);

      if (
        !typing &&
        !taskModal &&
        !taskToDelete &&
        event.key.toLowerCase() === "n" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        event.preventDefault();
        openCreateTask();
      }
    };

    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, [openCreateTask, taskModal, taskToDelete]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <div
        className={`sidebar-scrim ${sidebarOpen ? "is-visible" : ""}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="app-shell-main">
        <Navbar
          onOpenSidebar={() => setSidebarOpen(true)}
          searchInputRef={searchInputRef}
        />
        <main className="app-content" id="main-content">
          <Outlet />
        </main>
      </div>
      <TaskFormModal />
      <ConfirmDeleteModal />
      <Toast />
    </div>
  );
}
