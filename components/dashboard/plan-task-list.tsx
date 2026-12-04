"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  createPlanTaskAction,
  deletePlanTaskAction,
  updatePlanTaskAction,
} from "@/app/actions/plan-dashboard-actions";
import { DashboardIcon } from "@/components/dashboard/dashboard-icon";
import ConfirmationDialog from "@/components/dashboard/confirmation-dialog";
import type {
  PlanActionState,
  PlanTaskAssignee,
  PlanTask,
  PlanTaskStatus,
} from "@/lib/plan-dashboard-types";

const taskStatusOptions: { value: PlanTaskStatus; label: string }[] = [
  { value: "NOT_STARTED", label: "Not started" },
  { value: "DONE", label: "Done" },
];

export default function TaskList({
  planId,
  tasks,
  assignees,
  today,
  canEdit,
}: {
  planId: string;
  tasks: PlanTask[];
  assignees: PlanTaskAssignee[];
  today: string;
  canEdit: boolean;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<PlanTaskStatus | "ALL">("ALL");
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("ASC");
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<PlanTask | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<PlanTask | null>(null);
  const filteredTasks = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return tasks
      .filter((task) => {
        const matchesSearch =
          normalizedSearch.length === 0 ||
          `${task.title} ${task.description ?? ""}`
            .toLowerCase()
            .includes(normalizedSearch);
        const matchesStatus = status === "ALL" || task.status === status;

        return matchesSearch && matchesStatus;
      })
      .sort((left, right) => {
        if (!left.deadline) return right.deadline ? 1 : 0;
        if (!right.deadline) return -1;
        const order = left.deadline.localeCompare(right.deadline);
        return sortDirection === "ASC" ? order : -order;
      });
  }, [search, sortDirection, status, tasks]);

  function openCreateTask() {
    setEditingTask(null);
    setIsTaskFormOpen(true);
  }

  function openEditTask(task: PlanTask) {
    setEditingTask(task);
    setIsTaskFormOpen(true);
  }

  function requestDeleteTask(task: PlanTask) {
    setTaskToDelete(task);
    setEditingTask(null);
    setIsTaskFormOpen(false);
  }

  async function saveTask(task: {
    id?: string;
    title: string;
    description: string;
    deadline: string;
    status: PlanTaskStatus;
    assigneeId: string;
  }): Promise<PlanActionState> {
    const input = {
      planId,
      title: task.title,
      description: task.description,
      deadline: task.deadline,
      status: task.status,
      assigneeId: task.assigneeId,
    };
    const result = task.id
      ? await updatePlanTaskAction({ ...input, taskId: task.id })
      : await createPlanTaskAction(input);
    if (result.success) {
      setIsTaskFormOpen(false);
      setEditingTask(null);
      router.refresh();
    }
    return result;
  }

  return (
    <>
      <section
        className="dashboard-panel plan-task-list-panel"
        aria-labelledby="plan-tasks-heading"
      >
        <div className="dashboard-panel-heading plan-task-list-heading">
          <div>
            <h2 id="plan-tasks-heading">Tasks</h2>
            <p>Keep the next steps clear and manageable.</p>
          </div>
          {canEdit && (
            <button
              className="button button-primary plan-add-task-button"
              type="button"
              onClick={openCreateTask}
            >
              <DashboardIcon name="plus" />
              Add task
            </button>
          )}
        </div>
        <div className="plan-task-toolbar">
          <label className="plan-task-search">
            <DashboardIcon name="search" />
            <input
              aria-label="Search tasks"
              type="search"
              placeholder="Search tasks"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label className="plan-task-select">
            <span className="team-visually-hidden">Filter tasks by status</span>
            <select
              aria-label="Filter tasks by status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as PlanTaskStatus | "ALL")
              }
            >
              <option value="ALL">All statuses</option>
              {taskStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <DashboardIcon name="chevron" />
          </label>
          <label className="plan-task-select plan-task-sort">
            <span className="team-visually-hidden">Sort tasks by deadline</span>
            <select
              aria-label="Sort tasks by deadline"
              value={sortDirection}
              onChange={(event) =>
                setSortDirection(event.target.value as "ASC" | "DESC")
              }
            >
              <option value="ASC">Deadline: soonest</option>
              <option value="DESC">Deadline: latest</option>
            </select>
            <DashboardIcon name="chevron" />
          </label>
        </div>
        {filteredTasks.length > 0 ? (
          <div className="plan-task-list">
            {filteredTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                today={today}
                canEdit={canEdit}
                onEdit={() => openEditTask(task)}
                onDelete={() => requestDeleteTask(task)}
              />
            ))}
          </div>
        ) : (
          <div className="dashboard-empty-state plan-task-empty">
            <span className="dashboard-empty-icon">
              <DashboardIcon name="plan" />
            </span>
            <h3>{tasks.length === 0 ? "No tasks yet" : "No tasks match your filters"}</h3>
            <p>
              {tasks.length === 0
                ? canEdit
                  ? "Add a task to give this plan a clear next step."
                  : "No tasks have been added to this plan."
                : "Try another search or status filter."}
            </p>
            {tasks.length === 0 && canEdit ? (
              <button
                className="button button-secondary plan-empty-add-button"
                type="button"
                onClick={openCreateTask}
              >
                <DashboardIcon name="plus" />
                Add your first task
              </button>
            ) : tasks.length > 0 ? (
              <button
                className="dashboard-text-link"
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatus("ALL");
                }}
              >
                Clear filters
              </button>
            ) : null}
          </div>
        )}
      </section>
      {isTaskFormOpen && (
        <TaskFormDialog
          task={editingTask ?? undefined}
          assignees={assignees}
          onSave={saveTask}
          onClose={() => {
            setIsTaskFormOpen(false);
            setEditingTask(null);
          }}
          onDelete={
            editingTask && canEdit
              ? () => requestDeleteTask(editingTask)
              : undefined
          }
        />
      )}
      {taskToDelete && (
        <ConfirmationDialog
          title="Delete task?"
          description={`“${taskToDelete.title}” will be permanently deleted.`}
          confirmLabel="Delete task"
          onCancel={() => setTaskToDelete(null)}
          onConfirm={() =>
            deletePlanTaskAction({ planId, taskId: taskToDelete.id })
          }
          onConfirmed={() => {
            setTaskToDelete(null);
            router.refresh();
          }}
        />
      )}
    </>
  );
}

export function TaskRow({
  task,
  today,
  canEdit,
  onEdit,
  onDelete,
}: {
  task: PlanTask;
  today: string;
  canEdit: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const isOverdue =
    task.deadline !== null &&
    task.deadline < today &&
    task.status !== "DONE";
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <article className="plan-task-row">
      <button
        className="plan-task-main"
        type="button"
        onClick={onEdit}
        disabled={!canEdit}
        aria-label={`Edit task: ${task.title}`}
      >
        <span
          className={`plan-task-check${task.status === "DONE" ? " is-complete" : ""}`}
          aria-hidden="true"
        >
          {task.status === "DONE" && <DashboardIcon name="check" />}
        </span>
        <span className="plan-task-copy">
          <strong>{task.title}</strong>
          {task.description && <span>{task.description}</span>}
        </span>
      </button>
      <div className="plan-task-meta">
        <span className={`plan-task-date${isOverdue ? " is-overdue" : ""}`}>
          <DashboardIcon name="clock" />
          {task.deadline ? formatTaskDate(task.deadline) : "No deadline"}
        </span>
        <span className={`plan-task-status plan-task-status--${task.status.toLowerCase()}`}>
          {getTaskStatusLabel(task.status)}
        </span>
        {task.assignee && (
          <span className="plan-task-assignee" title={task.assignee.email}>
            {task.assignee.name}
          </span>
        )}
      </div>
      {canEdit && (
        <details
          className="plan-task-actions"
          open={menuOpen}
          onToggle={(event) => setMenuOpen(event.currentTarget.open)}
        >
          <summary aria-label={`More actions for ${task.title}`}>
            <DashboardIcon name="more" />
          </summary>
          <div className="plan-task-actions-menu">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onEdit();
              }}
            >
              Edit task
            </button>
            <button
              className="plan-task-delete-action"
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onDelete();
              }}
            >
              Delete task
            </button>
          </div>
        </details>
      )}
    </article>
  );
}

export function TaskFormDialog({
  task,
  assignees,
  onClose,
  onSave,
  onDelete,
}: {
  task?: PlanTask;
  assignees: PlanTaskAssignee[];
  onClose: () => void;
  onSave: (task: {
    id?: string;
    title: string;
    description: string;
    deadline: string;
    status: PlanTaskStatus;
    assigneeId: string;
  }) => Promise<PlanActionState>;
  onDelete?: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    dialogRef.current?.focus();
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isPending) onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPending, onClose]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const title = formData.get("title");
    const description = formData.get("description");
    const deadline = formData.get("deadline");
    const status = formData.get("status");
    const assigneeId = formData.get("assigneeId");
    if (typeof title !== "string" || title.trim().length === 0) {
      setError("Enter a task title.");
      return;
    }
    if (
      typeof description !== "string" ||
      typeof deadline !== "string" ||
      typeof assigneeId !== "string" ||
      !isPlanTaskStatus(status)
    ) {
      setError("Choose a valid task status.");
      return;
    }

    setError("");
    setIsPending(true);
    try {
      const result = await onSave({
        id: task?.id,
        title: title.trim(),
        description: description.trim(),
        deadline,
        status,
        assigneeId,
      });
      if (!result.success) {
        setError(result.message);
      }
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div
      className="dashboard-modal-backdrop"
      onMouseDown={(event) => {
        if (!isPending && event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="dashboard-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-heading"
        ref={dialogRef}
        tabIndex={-1}
      >
        <div className="dashboard-modal-heading">
          <div>
            <span className="dashboard-modal-icon">
              <DashboardIcon name="plan" />
            </span>
            <h2 id="task-form-heading">{task ? "Edit task" : "Add a task"}</h2>
            <p>Changes are saved to this plan.</p>
          </div>
          <button
            className="dashboard-icon-button"
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            disabled={isPending}
          >
            <DashboardIcon name="close" />
          </button>
        </div>
        <form className="dashboard-modal-form" onSubmit={handleSubmit}>
          <label className="dashboard-form-field">
            <span>Task title</span>
            <input
              name="title"
              type="text"
              defaultValue={task?.title}
              placeholder="e.g. Review project brief"
              maxLength={120}
              required
              autoFocus
            />
          </label>
          <label className="dashboard-form-field">
            <span>
              Description <small>Optional</small>
            </span>
            <textarea
              name="description"
              defaultValue={task?.description ?? ""}
              placeholder="Add a little more context"
              rows={3}
              maxLength={300}
            />
          </label>
          <div className="dashboard-form-grid">
            <label className="dashboard-form-field">
              <span>Deadline</span>
              <input
                name="deadline"
                type="date"
                defaultValue={task?.deadline ?? ""}
              />
            </label>
            <label className="dashboard-form-field">
              <span>Status</span>
              <select name="status" defaultValue={task?.status ?? "NOT_STARTED"}>
                {taskStatusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="dashboard-form-field">
            <span>Assign to <small>Optional</small></span>
            <select
              name="assigneeId"
              defaultValue={task?.assignee?.id ?? ""}
            >
              <option value="">Unassigned</option>
              {assignees.map((assignee) => (
                <option key={assignee.id} value={assignee.id}>
                  {assignee.name} ({assignee.email})
                </option>
              ))}
            </select>
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="dashboard-modal-actions plan-task-modal-actions">
            {onDelete && (
              <button
                className="plan-modal-delete-button"
                type="button"
                onClick={onDelete}
                disabled={isPending}
              >
                Delete task
              </button>
            )}
            <button
              className="button button-secondary"
              type="button"
              onClick={onClose}
              disabled={isPending}
            >
              Cancel
            </button>
            <button
              className="button button-primary"
              type="submit"
              disabled={isPending}
            >
              {isPending ? "Saving..." : task ? "Save changes" : "Create task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function isPlanTaskStatus(value: FormDataEntryValue | null): value is PlanTaskStatus {
  return (
    typeof value === "string" &&
    taskStatusOptions.some((option) => option.value === value)
  );
}

function getTaskStatusLabel(status: PlanTaskStatus) {
  return taskStatusOptions.find((option) => option.value === status)?.label ?? status;
}

function formatTaskDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00.000Z`));
}
