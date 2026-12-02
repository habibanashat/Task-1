import { useMemo } from "react";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { useTask } from "../../hooks/useTask";
import {
  countActiveFilters,
  DEFAULT_FILTERS,
  LABELS,
  MEMBERS,
  PRIORITIES,
  STATUSES,
} from "../../utils/taskUtils";

function FilterSelect({ label, value, onChange, children }) {
  return (
    <div className="filter-select-wrap">
      <select
        className="filter-select"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
      >
        {children}
      </select>
      <ChevronDown size={13} className="filter-select-chevron" aria-hidden="true" />
    </div>
  );
}

export default function FilterBar({
  showSearch = false,
  showSort = true,
  showStatus = false,
}) {
  const { filters, updateFilter, resetFilters, filteredTasks, tasks } = useTask();
  const activeCount = countActiveFilters(filters);

  /** Include user-created labels alongside the curated workspace labels. */
  const labelOptions = useMemo(() => {
    const standard = LABELS.map((label) => label.name);
    const custom = Array.from(
      new Set(tasks.flatMap((task) => task.tags || [])),
    )
      .filter((name) => !standard.includes(name))
      .sort((a, b) => a.localeCompare(b));
    return [...standard, ...custom];
  }, [tasks]);
  const isDirty =
    activeCount > 0 ||
    (showSort && filters.sortBy !== DEFAULT_FILTERS.sortBy) ||
    (showStatus && filters.status !== DEFAULT_FILTERS.status);

  return (
    <div className="filter-bar">
      <div className="filter-bar-main">
        {showSearch ? (
          <div className="inline-search">
            <Search size={15} />
            <input
              type="search"
              value={filters.search}
              onChange={(event) => updateFilter("search", event.target.value)}
              placeholder="Search tasks..."
              aria-label="Search tasks"
            />
            {filters.search ? (
              <button
                type="button"
                onClick={() => updateFilter("search", "")}
                aria-label="Clear task search"
              >
                <X size={13} />
              </button>
            ) : null}
          </div>
        ) : (
          <span className="filter-bar-label">
            <SlidersHorizontal size={14} />
            Filters
          </span>
        )}

        <div className="filter-controls">
          {showStatus ? (
            <FilterSelect
              label="Filter by status"
              value={filters.status || "all"}
              onChange={(value) => updateFilter("status", value)}
            >
              <option value="all">All stages</option>
              {STATUSES.map((status) => (
                <option key={status.id} value={status.id}>
                  {status.label}
                </option>
              ))}
            </FilterSelect>
          ) : null}

          <FilterSelect
            label="Filter by priority"
            value={filters.priority}
            onChange={(value) => updateFilter("priority", value)}
          >
            <option value="all">All priorities</option>
            {PRIORITIES.map((priority) => (
              <option key={priority.id} value={priority.id}>
                {priority.label} priority
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            label="Filter by label"
            value={filters.label}
            onChange={(value) => updateFilter("label", value)}
          >
            <option value="all">All labels</option>
            {labelOptions.map((labelName) => (
              <option key={labelName} value={labelName}>
                {labelName}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            label="Filter by assignee"
            value={filters.assignee}
            onChange={(value) => updateFilter("assignee", value)}
          >
            <option value="all">All teammates</option>
            {MEMBERS.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            label="Filter by deadline"
            value={filters.timeline}
            onChange={(value) => updateFilter("timeline", value)}
          >
            <option value="all">All deadlines</option>
            <option value="overdue">Overdue</option>
            <option value="today">Due today</option>
            <option value="week">Next 7 days</option>
            <option value="completed">Completed</option>
          </FilterSelect>

          {showSort ? (
            <FilterSelect
              label="Sort tasks"
              value={filters.sortBy}
              onChange={(value) => updateFilter("sortBy", value)}
            >
              <option value="manual">Board order</option>
              <option value="due">Due date</option>
              <option value="priority">Priority</option>
              <option value="title">Title A–Z</option>
              <option value="recent">Recently added</option>
            </FilterSelect>
          ) : null}
        </div>
      </div>

      <div className="filter-bar-meta">
        {isDirty ? (
          <button
            type="button"
            className="reset-filters"
            onClick={resetFilters}
          >
            <X size={13} />
            Reset
            {activeCount > 0 ? (
              <span className="reset-count">{activeCount}</span>
            ) : null}
          </button>
        ) : null}
        <span className="results-count">
          <strong>{filteredTasks.length}</strong> of {tasks.length}
        </span>
      </div>
    </div>
  );
}
