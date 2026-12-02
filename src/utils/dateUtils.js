const SHORT_DATE = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});

const LONG_DATE = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
});

const MONTH_YEAR = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
});

/** Convert a Date to a local yyyy-mm-dd string (without UTC drift). */
export function toISODate(date = new Date()) {
  const value = date instanceof Date ? date : new Date(date);
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function todayISO() {
  return toISODate(new Date());
}

/** Parse either a local ISO date or a timestamp into a local Date. */
export function parseLocalDate(value) {
  if (!value) return null;
  if (value instanceof Date) return new Date(value);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value));
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function addDays(date, amount) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

export function addDaysISO(amount, from = new Date()) {
  return toISODate(addDays(from, amount));
}

export function differenceInCalendarDays(a, b) {
  const first = parseLocalDate(a);
  const second = parseLocalDate(b);
  if (!first || !second) return null;
  first.setHours(0, 0, 0, 0);
  second.setHours(0, 0, 0, 0);
  return Math.round((first - second) / 86_400_000);
}

export function formatShortDate(value) {
  const date = parseLocalDate(value);
  return date ? SHORT_DATE.format(date) : "No deadline";
}

export function formatLongDate(value) {
  const date = parseLocalDate(value);
  return date ? LONG_DATE.format(date) : "No deadline";
}

export function formatMonthYear(value) {
  const date = parseLocalDate(value) || new Date();
  return MONTH_YEAR.format(date);
}

export function formatHeaderDate(value = new Date()) {
  return LONG_DATE.format(value instanceof Date ? value : parseLocalDate(value));
}

/**
 * Deadline metadata used for badges, alerts, and card emphasis.
 * Completed tasks never count as overdue.
 */
export function getDueMeta(dueDate, status = "todo") {
  if (!dueDate) {
    return { label: "No deadline", tone: "none", days: null, short: "—" };
  }
  const days = differenceInCalendarDays(dueDate, new Date());
  if (days === null) {
    return { label: "No deadline", tone: "none", days: null, short: "—" };
  }
  if (status === "done") {
    return {
      label: "Completed",
      tone: "done",
      days,
      short: formatShortDate(dueDate),
    };
  }
  if (days < 0) {
    return {
      label: `${Math.abs(days)} ${Math.abs(days) === 1 ? "day" : "days"} overdue`,
      tone: "overdue",
      days,
      short: formatShortDate(dueDate),
    };
  }
  if (days === 0) {
    return { label: "Due today", tone: "today", days, short: "Today" };
  }
  if (days === 1) {
    return { label: "Due tomorrow", tone: "soon", days, short: "Tomorrow" };
  }
  if (days <= 3) {
    return {
      label: `In ${days} days`,
      tone: "soon",
      days,
      short: formatShortDate(dueDate),
    };
  }
  return {
    label: formatShortDate(dueDate),
    tone: "normal",
    days,
    short: formatShortDate(dueDate),
  };
}

/** Six-week calendar grid beginning on Sunday. */
export function getCalendarDays(monthDate) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const first = new Date(year, month, 1);
  const start = addDays(first, -first.getDay());
  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

export function isSameMonth(date, monthDate) {
  return (
    date.getFullYear() === monthDate.getFullYear() &&
    date.getMonth() === monthDate.getMonth()
  );
}

export function isToday(value) {
  return differenceInCalendarDays(value, new Date()) === 0;
}
