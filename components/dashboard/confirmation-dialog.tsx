"use client";

import { useEffect, useRef, useState } from "react";
import type { PlanActionState } from "@/lib/plan-dashboard-types";

export default function ConfirmationDialog({
  title,
  description,
  confirmLabel,
  onCancel,
  onConfirm,
  onConfirmed,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => Promise<PlanActionState>;
  onConfirmed?: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  async function handleConfirm() {
    setIsPending(true);
    setError("");
    try {
      const result = await onConfirm();
      if (result.success) {
        onConfirmed?.();
      } else {
        setError(result.message);
      }
    } finally {
      setIsPending(false);
    }
  }

  useEffect(() => {
    dialogRef.current?.focus();
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isPending) onCancel();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPending, onCancel]);

  return (
    <div
      className="dashboard-modal-backdrop"
      onMouseDown={(event) => {
        if (!isPending && event.target === event.currentTarget) onCancel();
      }}
    >
      <div
        className="dashboard-modal dashboard-modal-compact"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirmation-dialog-title"
        aria-describedby="confirmation-dialog-description"
        ref={dialogRef}
        tabIndex={-1}
      >
        <div className="dashboard-modal-heading">
          <div>
            <span className="dashboard-modal-icon plan-confirmation-icon">
              <span aria-hidden="true">!</span>
            </span>
            <h2 id="confirmation-dialog-title">{title}</h2>
            <p id="confirmation-dialog-description">{description}</p>
          </div>
          <button
            className="dashboard-icon-button"
            type="button"
            aria-label="Close dialog"
            onClick={onCancel}
            disabled={isPending}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <div className="dashboard-modal-actions">
          <button
            className="button button-secondary"
            type="button"
            onClick={onCancel}
            disabled={isPending}
          >
            Cancel
          </button>
          <button
            className="button plan-danger-button"
            type="button"
            onClick={handleConfirm}
            disabled={isPending}
          >
            {isPending ? "Working..." : confirmLabel}
          </button>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
