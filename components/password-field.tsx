"use client";

import { useState } from "react";

export default function PasswordField({
  autoComplete,
}: {
  autoComplete: "current-password" | "new-password";
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="password-input-wrap">
      <input
        id="password"
        name="password"
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        placeholder="At least 8 characters"
        required
      />
      <button
        className="password-visibility"
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
      >
        {visible ? (
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M3 3l14 14M8.6 8.6a2 2 0 0 0 2.8 2.8" />
            <path d="M7.1 4.1A8.8 8.8 0 0 1 10 3.6c4.2 0 7.2 4.4 7.2 4.4a7.8 7.8 0 0 1-2.2 2.4M5.1 5.1C3.6 6.1 2.8 8 2.8 8s3 4.4 7.2 4.4c.7 0 1.4-.1 2-.4" />
          </svg>
        ) : (
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M2.8 10s3-4.4 7.2-4.4 7.2 4.4 7.2 4.4-3 4.4-7.2 4.4S2.8 10 2.8 10Z" />
            <circle cx="10" cy="10" r="2" />
          </svg>
        )}
      </button>
    </div>
  );
}
