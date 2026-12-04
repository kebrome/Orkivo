"use client";

import { useActionState, useEffect, useRef } from "react";
import { createTeamAction } from "@/app/actions/actions";
import { DashboardIcon } from "@/components/dashboard/dashboard-icon";
import type {
  CreateTeamActionState,
  DashboardTeam,
} from "@/lib/dashboard-types";

interface CreateTeamModalProps {
  onClose: () => void;
  onCreated: (team: Omit<DashboardTeam, "accent">) => void;
}

const initialState: CreateTeamActionState = {
  success: false,
  message: "",
};

export default function CreateTeamModal({
  onClose,
  onCreated,
}: CreateTeamModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const successHandledRef = useRef(false);
  const [state, formAction, isPending] = useActionState(
    createTeamAction,
    initialState,
  );

  useEffect(() => {
    dialogRef.current?.focus();
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isPending) onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPending, onClose]);

  useEffect(() => {
    if (state.success && !successHandledRef.current) {
      successHandledRef.current = true;
      onCreated(state.team);
      onClose();
    }
  }, [onClose, onCreated, state]);

  return (
    <div
      className="dashboard-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isPending) onClose();
      }}
    >
      <div
        className="dashboard-modal dashboard-modal-compact"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-team-heading"
        ref={dialogRef}
        tabIndex={-1}
      >
        <div className="dashboard-modal-heading">
          <div>
            <span className="dashboard-modal-icon">
              <DashboardIcon name="team" />
            </span>
            <h2 id="create-team-heading">Create a team</h2>
            <p>Bring your people together in one workspace.</p>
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
        <form className="dashboard-modal-form" action={formAction}>
          <label className="dashboard-form-field">
            <span>Team name</span>
            <input
              name="name"
              type="text"
              placeholder="e.g. Product team"
              maxLength={15}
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
              placeholder="What will your team work on?"
              rows={3}
              maxLength={500}
            />
          </label>
          {!state.success && state.message && (
            <p className="form-error" role="alert">
              {state.message}
            </p>
          )}
          <div className="dashboard-modal-actions">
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
              {isPending ? "Creating..." : "Create team"}
              <DashboardIcon name="arrow" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
