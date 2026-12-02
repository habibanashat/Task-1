import { addDaysISO } from "./dateUtils";

const timestampDaysAgo = (days) =>
  new Date(Date.now() - days * 86_400_000).toISOString();

/**
 * Demo workspace data is generated relative to the current date so overdue,
 * due-soon, and completed states always demonstrate the deadline features.
 */
export function createSeedTasks() {
  return [
    {
      id: "task-onboarding-flow",
      title: "Define the new onboarding flow",
      description:
        "Map the first-run experience from sign-up to the user's first completed task.",
      status: "progress",
      priority: "high",
      dueDate: addDaysISO(2),
      tags: ["Design", "Research"],
      assignee: "sofia",
      createdAt: timestampDaysAgo(6),
      completedAt: null,
    },
    {
      id: "task-design-tokens",
      title: "Audit component library tokens",
      description:
        "Check spacing, radius, and typography tokens against the new visual language.",
      status: "todo",
      priority: "medium",
      dueDate: addDaysISO(4),
      tags: ["Development", "Design"],
      assignee: "marcus",
      createdAt: timestampDaysAgo(3),
      completedAt: null,
    },
    {
      id: "task-empty-states",
      title: "Build dashboard empty states",
      description:
        "Create friendly first-use states for the board, search results, and activity feed.",
      status: "review",
      priority: "high",
      dueDate: addDaysISO(-1),
      tags: ["Development"],
      assignee: "alex",
      createdAt: timestampDaysAgo(9),
      completedAt: null,
    },
    {
      id: "task-launch-copy",
      title: "Write launch announcement",
      description:
        "Draft the product update for the newsletter and publish a short version for social.",
      status: "todo",
      priority: "low",
      dueDate: addDaysISO(6),
      tags: ["Marketing"],
      assignee: "priya",
      createdAt: timestampDaysAgo(2),
      completedAt: null,
    },
    {
      id: "task-usability",
      title: "Usability test — checkout",
      description:
        "Run five moderated sessions, capture friction points, and share a highlight reel.",
      status: "progress",
      priority: "medium",
      dueDate: addDaysISO(0),
      tags: ["Research"],
      assignee: "sofia",
      createdAt: timestampDaysAgo(4),
      completedAt: null,
    },
    {
      id: "task-roadmap",
      title: "Finalize Q3 roadmap",
      description:
        "Align the leadership team on the three bets for next quarter and the success metrics.",
      status: "review",
      priority: "medium",
      dueDate: addDaysISO(3),
      tags: ["Planning", "Meetings"],
      assignee: "alex",
      createdAt: timestampDaysAgo(7),
      completedAt: null,
    },
    {
      id: "task-mobile-dnd",
      title: "Fix drag-and-drop on mobile",
      description:
        "Add a reliable fallback for touch devices and verify status changes persist on refresh.",
      status: "todo",
      priority: "high",
      dueDate: addDaysISO(-2),
      tags: ["Development"],
      assignee: "marcus",
      createdAt: timestampDaysAgo(8),
      completedAt: null,
    },
    {
      id: "task-brand-illustrations",
      title: "Refresh brand illustration set",
      description:
        "Replace legacy spot illustrations with the friendlier, geometric illustration kit.",
      status: "done",
      priority: "medium",
      dueDate: addDaysISO(-3),
      tags: ["Design"],
      assignee: "priya",
      createdAt: timestampDaysAgo(14),
      completedAt: timestampDaysAgo(3),
    },
    {
      id: "task-event-schema",
      title: "Ship analytics event schema",
      description:
        "Define and deploy the core product events, then validate the new dashboard funnel.",
      status: "done",
      priority: "high",
      dueDate: addDaysISO(-5),
      tags: ["Development", "Planning"],
      assignee: "alex",
      createdAt: timestampDaysAgo(16),
      completedAt: timestampDaysAgo(2),
    },
    {
      id: "task-demo-prep",
      title: "Stakeholder demo prep",
      description:
        "Prepare the story, clean up the demo workspace, and rehearse the five-minute walkthrough.",
      status: "progress",
      priority: "high",
      dueDate: addDaysISO(1),
      tags: ["Meetings", "Planning"],
      assignee: "sofia",
      createdAt: timestampDaysAgo(1),
      completedAt: null,
    },
    {
      id: "task-status-template",
      title: "Update weekly status template",
      description:
        "Simplify the update to decisions, risks, and next steps so it takes under five minutes.",
      status: "done",
      priority: "low",
      dueDate: addDaysISO(-1),
      tags: ["Planning"],
      assignee: "alex",
      createdAt: timestampDaysAgo(11),
      completedAt: timestampDaysAgo(1),
    },
    {
      id: "task-competitor-pricing",
      title: "Research competitor pricing",
      description:
        "Compare packaging and trial conversion across the three closest competitors.",
      status: "review",
      priority: "low",
      dueDate: addDaysISO(7),
      tags: ["Research", "Marketing"],
      assignee: "priya",
      createdAt: timestampDaysAgo(5),
      completedAt: null,
    },
  ];
}
