"use client";

import { useActionState, useEffect, useRef } from "react";
import { createPlanAction } from "@/app/actions/actions";
import { DashboardIcon } from "@/components/dashboard/dashboard-icon";
import type {
  CreatePlanActionState,
  DashboardPlan,
} from "@/lib/dashboard-types";

interface CreatePlanModalProps {
  onClose: () => void;
  onCreated: (plan: DashboardPlan) => void;
}

const initialState: CreatePlanActionState = {
  success: false,
  message: "",
};

export default function CreatePlanModal({
  onClose,
  onCreated,
}: CreatePlanModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const successHandledRef = useRef(false);
  const [state, formAction, isPending] = useActionState(
    createPlanAction,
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
      onCreated(state.plan);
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
        className="dashboard-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-plan-heading"
        ref={dialogRef}
        tabIndex={-1}
      >
        <div className="dashboard-modal-heading">
          <div>
            <span className="dashboard-modal-icon">
              <DashboardIcon name="plan" />
            </span>
            <h2 id="create-plan-heading">Create a personal plan</h2>
            <p>Give your next idea a little structure.</p>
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
            <span>Plan title</span>
            <input
              name="name"
              type="text"
              placeholder="e.g. Product launch"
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
              placeholder="What would you like to accomplish?"
              rows={3}
              maxLength={500}
            />
          </label>
          <label className="dashboard-form-field">
            <span>Deadline</span>
            <input name="deadline" type="date" required />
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
              {isPending ? "Creating..." : "Create plan"}
              <DashboardIcon name="arrow" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
