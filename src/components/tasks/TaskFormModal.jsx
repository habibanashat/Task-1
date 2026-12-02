import { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  PencilLine,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import Modal from "../ui/Modal";
import Avatar from "../ui/Avatar";
import { useTask } from "../../hooks/useTask";
import {
  addDaysISO,
  formatHeaderDate,
  parseLocalDate,
  toISODate,
} from "../../utils/dateUtils";
import {
  LABELS,
  MEMBERS,
  PRIORITIES,
  STATUSES,
} from "../../utils/taskUtils";

const DATE_SHORTCUTS = [
  { label: "Today", offset: 0 },
  { label: "Tomorrow", offset: 1 },
  { label: "Next week", offset: 7 },
];

function TaskForm({ modal }) {
  const { saveTask, closeTaskModal, deleteTask } = useTask();
  const isEditing = modal.mode === "edit";
  const task = modal.task;
  const defaults = modal.defaults || {};
  const [values, setValues] = useState(() => ({
    title: task?.title || "",
    description: task?.description || "",
    status: task?.status || defaults.status || "todo",
    priority: task?.priority || defaults.priority || "medium",
    dueDate: task?.dueDate || defaults.dueDate || addDaysISO(3),
    tags: Array.isArray(task?.tags) ? task.tags : defaults.tags || [],
    assignee: task?.assignee || defaults.assignee || "alex",
  }));
  const [tagInput, setTagInput] = useState("");
  const [errors, setErrors] = useState({});
  const tagInputRef = useRef(null);

  const dateIsPast = useMemo(() => {
    if (!values.dueDate) return false;
    return values.dueDate < addDaysISO(0);
  }, [values.dueDate]);

  const updateField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  };

  const addTag = (rawValue) => {
    const clean = String(rawValue || "")
      .trim()
      .replace(/^#/, "")
      .replace(/\s+/g, " ")
      .slice(0, 24);
    if (!clean) return;
    if (values.tags.includes(clean)) {
      setTagInput("");
      return;
    }
    if (values.tags.length >= 5) {
      setErrors((current) => ({
        ...current,
        tags: "You can add up to 5 labels to a task.",
      }));
      return;
    }
    setValues((current) => ({ ...current, tags: [...current.tags, clean] }));
    setErrors((current) => ({ ...current, tags: undefined }));
    setTagInput("");
  };

  const removeTag = (tag) => {
    updateField(
      "tags",
      values.tags.filter((item) => item !== tag),
    );
  };

  const validate = () => {
    const next = {};
    if (values.title.trim().length < 3) {
      next.title = "Add a clear title with at least 3 characters.";
    }
    if (values.title.trim().length > 80) {
      next.title = "Keep the title under 80 characters.";
    }
    if (values.description.trim().length > 500) {
      next.description = "Keep the description under 500 characters.";
    }
    if (!values.dueDate) {
      next.dueDate = "Choose a deadline for this task.";
    } else {
      const parsed = parseLocalDate(values.dueDate);
      if (!parsed || toISODate(parsed) !== values.dueDate) {
        next.dueDate = "Enter a valid deadline.";
      }
    }
    if (values.tags.length > 5) {
      next.tags = "You can add up to 5 labels to a task.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    const pendingTag = tagInput.trim().replace(/^#/, "").replace(/\s+/g, " ").slice(0, 24);
    const finalTags =
      pendingTag &&
      !values.tags.includes(pendingTag) &&
      values.tags.length < 5
        ? [...values.tags, pendingTag]
        : values.tags;
    saveTask({
      title: values.title.trim(),
      description: values.description.trim(),
      status: values.status,
      priority: values.priority,
      dueDate: values.dueDate,
      tags: finalTags,
      assignee: values.assignee,
    });
  };

  const handleDelete = () => {
    closeTaskModal();
    deleteTask(task);
  };

  const titleId = "task-modal-title";

  return (
    <Modal
      onClose={closeTaskModal}
      size="lg"
      labelledBy={titleId}
      className="task-form-modal"
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="modal-heading">
          <span className="modal-heading-icon">
            {isEditing ? <PencilLine size={19} /> : <Plus size={20} />}
          </span>
          <div>
            <p className="modal-eyebrow">{isEditing ? "Edit task" : "New task"}</p>
            <h2 id={titleId}>
              {isEditing ? "Refine the details" : "What needs to get done?"}
            </h2>
            <p className="modal-subtitle">
              {isEditing
                ? "Keep the work, deadline, and ownership aligned."
                : "Add a task to your team's board and keep momentum going."}
            </p>
          </div>
        </div>

        <div className="modal-body-fields">
          <div className="form-field">
            <label htmlFor="task-title">
              Task title <span className="required-mark">*</span>
            </label>
            <input
              id="task-title"
              className={`form-control app-input ${errors.title ? "is-invalid" : ""}`}
              data-autofocus
              value={values.title}
              onChange={(event) => updateField("title", event.target.value)}
              placeholder="e.g. Review the onboarding prototype"
              maxLength={100}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? "title-error" : undefined}
            />
            <div className="field-meta-row">
              {errors.title ? (
                <span className="field-error" id="title-error" role="alert">
                  {errors.title}
                </span>
              ) : (
                <span className="field-hint">A short, action-led title works best.</span>
              )}
              <span className="character-count">{values.title.length}/80</span>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="task-description">Description</label>
            <textarea
              id="task-description"
              className={`form-control app-input app-textarea ${
                errors.description ? "is-invalid" : ""
              }`}
              rows={3}
              value={values.description}
              onChange={(event) => updateField("description", event.target.value)}
              placeholder="Add context, links, or a clear definition of done..."
              maxLength={550}
              aria-invalid={Boolean(errors.description)}
            />
            <div className="field-meta-row">
              {errors.description ? (
                <span className="field-error" role="alert">
                  {errors.description}
                </span>
              ) : (
                <span className="field-hint">Optional, but useful for handoffs.</span>
              )}
              <span
                className={`character-count ${
                  values.description.length > 500 ? "is-over" : ""
                }`}
              >
                {values.description.length}/500
              </span>
            </div>
          </div>

          <div className="row g-3">
            <div className="col-md-6">
              <div className="form-field">
                <span className="field-label">Priority</span>
                <div className="priority-choice-grid" role="radiogroup" aria-label="Priority">
                  {PRIORITIES.map((priority) => (
                    <button
                      type="button"
                      key={priority.id}
                      role="radio"
                      aria-checked={values.priority === priority.id}
                      className={`choice-button ${
                        values.priority === priority.id ? "is-active" : ""
                      }`}
                      style={{
                        "--choice-color": priority.color,
                        "--choice-bg": priority.bg,
                      }}
                      onClick={() => updateField("priority", priority.id)}
                    >
                      <span
                        className="priority-dot"
                        style={{ background: priority.dot }}
                      />
                      {priority.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="form-field">
                <span className="field-label">Workflow stage</span>
                <div className="status-choice-grid" role="radiogroup" aria-label="Status">
                  {STATUSES.map((status) => (
                    <button
                      type="button"
                      key={status.id}
                      role="radio"
                      aria-checked={values.status === status.id}
                      className={`status-choice-button ${
                        values.status === status.id ? "is-active" : ""
                      }`}
                      style={{
                        "--choice-color": status.color,
                        "--choice-bg": status.soft,
                      }}
                      onClick={() => updateField("status", status.id)}
                    >
                      <span
                        className="status-dot"
                        style={{ background: status.dot }}
                      />
                      {status.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="row g-3">
            <div className="col-md-7">
              <div className="form-field">
                <label htmlFor="task-due-date">
                  Deadline <span className="required-mark">*</span>
                </label>
                <div className="date-input-wrap">
                  <CalendarDays size={15} className="date-input-icon" />
                  <input
                    id="task-due-date"
                    type="date"
                    className={`form-control app-input ${
                      errors.dueDate ? "is-invalid" : ""
                    }`}
                    value={values.dueDate}
                    onChange={(event) => updateField("dueDate", event.target.value)}
                    aria-invalid={Boolean(errors.dueDate)}
                    aria-describedby={errors.dueDate ? "date-error" : undefined}
                  />
                </div>
                <div className="date-shortcuts">
                  {DATE_SHORTCUTS.map((shortcut) => {
                    const date = addDaysISO(shortcut.offset);
                    return (
                      <button
                        type="button"
                        key={shortcut.label}
                        className={`date-shortcut ${
                          values.dueDate === date ? "is-active" : ""
                        }`}
                        onClick={() => updateField("dueDate", date)}
                      >
                        {shortcut.label}
                      </button>
                    );
                  })}
                </div>
                {errors.dueDate ? (
                  <span className="field-error" id="date-error" role="alert">
                    {errors.dueDate}
                  </span>
                ) : null}
                {dateIsPast && !errors.dueDate ? (
                  <span className="field-warning">
                    <AlertTriangle size={13} />
                    This date has passed, so the task will be marked overdue.
                  </span>
                ) : null}
                <span className="field-hint d-block mt-1">
                  Due {formatHeaderDate(values.dueDate || new Date())}
                </span>
              </div>
            </div>
            <div className="col-md-5">
              <div className="form-field">
                <span className="field-label">Assign to</span>
                <div className="assignee-choice-grid">
                  {MEMBERS.map((member) => (
                    <button
                      type="button"
                      key={member.id}
                      className={`assignee-choice ${
                        values.assignee === member.id ? "is-active" : ""
                      }`}
                      onClick={() => updateField("assignee", member.id)}
                      aria-pressed={values.assignee === member.id}
                      title={`${member.name} · ${member.role}`}
                    >
                      <Avatar member={member} size={25} />
                      <span>{member.name.split(" ")[0]}</span>
                    </button>
                  ))}
                </div>
                <span className="field-hint">
                  {MEMBERS.find((member) => member.id === values.assignee)?.role}
                </span>
              </div>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="task-tags">
              Categories &amp; labels
              <span className="label-optional">optional</span>
            </label>
            <div
              className={`tag-input-wrap ${errors.tags ? "has-error" : ""}`}
              onClick={() => tagInputRef.current?.focus()}
            >
              {values.tags.map((tag) => (
                <span className="selected-tag" key={tag}>
                  {tag}
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      removeTag(tag);
                    }}
                    aria-label={`Remove ${tag} label`}
                  >
                    <X size={11} />
                  </button>
                </span>
              ))}
              <input
                id="task-tags"
                ref={tagInputRef}
                value={tagInput}
                onChange={(event) => setTagInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === ",") {
                    event.preventDefault();
                    addTag(tagInput);
                  }
                  if (event.key === "Backspace" && !tagInput && values.tags.length) {
                    removeTag(values.tags[values.tags.length - 1]);
                  }
                }}
                onBlur={() => addTag(tagInput)}
                placeholder={values.tags.length ? "Add another..." : "Type a label and press Enter"}
                maxLength={24}
                aria-invalid={Boolean(errors.tags)}
              />
            </div>
            {errors.tags ? (
              <span className="field-error" role="alert">
                {errors.tags}
              </span>
            ) : null}
            <div className="tag-suggestions">
              {LABELS.filter((label) => !values.tags.includes(label.name))
                .slice(0, 5)
                .map((label) => (
                  <button
                    type="button"
                    key={label.name}
                    className="tag-suggestion"
                    onClick={() => addTag(label.name)}
                  >
                    <Plus size={11} />
                    {label.name}
                  </button>
                ))}
            </div>
          </div>
        </div>

        <div className="modal-footer-row">
          <div>
            {isEditing ? (
              <button
                type="button"
                className="btn btn-danger-ghost"
                onClick={handleDelete}
              >
                <Trash2 size={15} />
                Delete task
              </button>
            ) : null}
          </div>
          <div className="modal-footer-actions">
            <button type="button" className="btn btn-light" onClick={closeTaskModal}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEditing ? <PencilLine size={15} /> : <Plus size={16} />}
              {isEditing ? "Save changes" : "Create task"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

export default function TaskFormModal() {
  const { taskModal } = useTask();
  if (!taskModal) return null;
  return (
    <TaskForm
      key={taskModal.task?.id || `new-${taskModal.defaults?.status || "todo"}`}
      modal={taskModal}
    />
  );
}
