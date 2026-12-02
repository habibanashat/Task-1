# Planora — Task Management Dashboard

A polished, responsive task management workspace for product teams. Planora combines a drag-and-drop Kanban board, deadline tracking, task search/filtering, a calendar, and workspace analytics in a clean SaaS-style interface.

The project uses **React 19**, **Vite**, **JavaScript (ES6+) and JSX**, **Bootstrap 5**, **React Context API**, and **React Router DOM**. It has no backend, database, API keys, or environment variables. All workspace data persists in the browser's `localStorage`.

---

## Features

### Kanban workflow
- Four stages: **To Do**, **In Progress**, **Review**, and **Done**
- Drag and drop between stages and for reordering within a stage
- Accessible “Move to” menu for touch devices and keyboard users
- Live column counts, drop targets, drag states, and quick-add buttons
- Dedicated empty state for each column

### Task management
- Create, edit, delete, duplicate, complete, and reopen tasks
- Title, description, priority, deadline, workflow stage, owner, and labels
- Low, Medium, and High priority levels
- Deadline shortcuts for today, tomorrow, and next week
- Form validation, invalid-input messages, and overdue warnings
- Confirmation dialog before deleting a task
- Toast feedback for completed actions

### Search, filter, and sort
- Global navbar search with `Ctrl K` / `⌘ K`
- Search by title, description, label, or teammate
- Filter by priority, label, assignee, and deadline state
- Sort by board order, due date, priority, title, or newest
- Shared filters between the dashboard and task list
- Clear-all-filters action and live result counts

### Deadline tracking
- Deadline badge on every card
- Red highlighting for overdue tasks
- Orange highlighting for tasks due today or within three days
- Clear completion styling and progress indicators
- Overdue dashboard alert and analytics focus list

### Dashboard and analytics
- Total, To Do, In Progress, Review, Completed, and Overdue KPIs
- Completion-rate calculations
- Completion trend chart with 7, 14, and 30-day ranges
- Workflow status donut and priority distribution
- Team workload and overdue focus panels
- CSV export for the task list or complete workspace

### Calendar
- Six-week monthly calendar
- Tasks displayed on their deadlines
- Previous/next month navigation and Today shortcut
- Add a task directly to a date
- Day-detail dialog for dates with multiple tasks
- Mobile agenda view and deadline radar

### Persistence and usability
- Automatic save after every task or status change
- Restore tasks after refresh or browser reopen
- Defensive parsing and normalization of stored data
- Empty workspace remains empty after refresh
- Restore-demo-workspace action from the profile menu
- Responsive sidebar, tables, charts, calendar, and dialogs
- Keyboard-operable controls, visible focus states, and reduced-motion support

---

## Requirements

- **Node.js 18 or newer**
- **npm** (included with Node.js)

No API keys, environment variables, backend, or database are needed.

## Installation and running

```bash
# Install dependencies
npm install

# Start the Vite development server
npm run dev

# Create the production build in dist/
npm run build

# Preview the production build locally
npm run preview
```

The development server prints its local URL, normally `http://localhost:5173`. The production preview normally runs at `http://localhost:4173`.

`package-lock.json` is included, so `npm ci` can also be used to install the exact locked dependency tree.

### Available scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create an optimized production build |
| `npm run preview` | Serve the production build locally |

---

## Using Planora

- **Create a task:** click *New task*, a column's plus button, or press `N` while not typing.
- **Edit a task:** click a card or choose *Edit task* from its menu.
- **Move a task:** drag it to another column or use the card menu's *Move to* options.
- **Complete a task:** move it to *Done* or use the checkbox in the task list.
- **Delete a task:** use the card menu or task editor, then confirm the deletion.
- **Filter the board:** use the shared filter bar below the KPI cards.
- **Search:** use the navbar search field. It works from any page.
- **Review deadlines:** use the overdue alert, notifications, or calendar.
- **Restore demo data:** open the profile menu and choose *Restore demo data*.

### Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl K` / `⌘ K` | Focus global search |
| `N` | Create a new task |
| `Enter` / `Space` on a card | Open task details |
| `Escape` | Close a menu, dialog, or mobile sidebar |

---

## Project structure

```text
planora-task-dashboard/
├── src/
│   ├── components/
│   │   ├── board/              # Filter toolbar, Kanban board, columns
│   │   ├── charts/             # Completion, status, and priority charts
│   │   ├── layout/             # App shell, sidebar, and navbar
│   │   ├── tasks/              # Task cards, forms, and delete dialog
│   │   └── ui/                 # Reusable avatar, badges, modal, stats, etc.
│   ├── context/
│   │   └── TaskContext.jsx     # Global task, filter, dialog, and toast state
│   ├── hooks/
│   │   ├── useClickOutside.js
│   │   └── useTask.js          # Context selectors and memoized grouping
│   ├── pages/
│   │   ├── AnalyticsPage.jsx
│   │   ├── CalendarPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── NotFoundPage.jsx
│   │   └── TasksPage.jsx
│   ├── styles/
│   │   ├── components.css      # Cards, board, forms, table, modals
│   │   ├── global.css          # Design tokens, shell, sidebar, navbar
│   │   ├── pages.css           # Page layouts, charts, responsive rules
│   │   └── typography.css      # Responsive readability scale
│   ├── utils/
│   │   ├── dateUtils.js        # Local-date, deadline, and calendar helpers
│   │   ├── seedTasks.js        # Date-relative demo workspace
│   │   └── taskUtils.js        # Domain constants, stats, filters, CSV export
│   ├── App.jsx                 # Provider and route composition
│   └── main.jsx                # React entry point and global styles
├── .gitignore                  # Excludes node_modules/, dist/, env files, logs
├── index.html                  # Vite HTML entry point
├── package.json                # Dependencies and npm scripts
├── package-lock.json           # Locked dependency tree
├── README.md
└── vite.config.js              # Minimal Vite + React configuration
```

### Architecture

- **React functional components and hooks** are used throughout; there is no direct DOM rendering or state manipulation outside React.
- **`TaskContext`** is the single source of truth for task CRUD, drag-and-drop movement, filters, dialog state, toasts, and derived statistics.
- **Reusable selectors** (`useFilteredTasks` and `useTaskGroups`) and `useMemo`/`useCallback` prevent unnecessary derived-state work.
- **React Router DOM** provides dashboard, task-list, calendar, analytics, and not-found routes.
- **Bootstrap 5** supplies the base grid, forms, tables, and utilities. Custom CSS provides the visual design and all responsive behavior.
- **HashRouter** makes route refreshes safe on static hosts without server rewrite rules.

### Vite configuration

The project uses the official `@vitejs/plugin-react` and no custom build plugins:

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  plugins: [react()],
});
```

`base: "./"` creates relative asset paths for static hosting and GitHub Pages project sites. `npm run build` outputs the deployable site to `dist/`.

### Data model

```js
{
  id: "unique-id",
  title: "Task title",
  description: "Task details",
  status: "todo" | "progress" | "review" | "done",
  priority: "low" | "medium" | "high",
  dueDate: "YYYY-MM-DD",
  tags: ["Design", "Research"],
  assignee: "alex" | "sofia" | "marcus" | "priya",
  createdAt: "ISO timestamp",
  completedAt: "ISO timestamp or null"
}
```

Tasks are stored under the localStorage key `planora.tasks.v1`.

---

## GitHub upload

The repository includes a `.gitignore` that excludes:

- `node_modules/`
- `dist/` and `dist-ssr/`
- `.env`, `.env.*`, and local environment files
- logs, coverage output, temporary files, and editor artifacts

Never commit dependencies, build output, `.env` files, or secret keys. `package-lock.json` should be committed.

To upload the project:

```bash
git init
git add .
git commit -m "Initial commit: Planora task dashboard"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

Before pushing, `git status` should show only source and configuration files. Verify ignored files with:

```bash
git check-ignore -v node_modules dist .env
```

### GitHub Pages / static hosting

Run `npm run build` and deploy the generated `dist/` directory using your preferred static-host workflow or GitHub Pages action. The relative `base: "./"` setting and hash-based routing avoid common project-site asset and refresh problems. Build output does not need to be committed.

---

## Quality checks

The project has been verified with:

- `npm install`
- `npm run dev` (development server responds successfully)
- `npm run build`
- Browser-based interaction checks covering CRUD, drag/drop, persistence, search, filters, dialogs, navigation, analytics, and calendar controls

The source is JavaScript/JSX only — there are no TypeScript or `.tsx` files.
