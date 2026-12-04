"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { updateProfileAction } from "@/app/actions/profile-actions";
import DashboardShell from "@/components/dashboard/dashboard-shell";
import { useTheme, type ThemePreference } from "@/components/theme-provider";
import type { DashboardData } from "@/lib/dashboard-types";
import type { ProfilePageData } from "@/lib/profile-types";

export default function ProfileDashboard({
  profile,
  dashboardData,
}: {
  profile: ProfilePageData;
  dashboardData: DashboardData;
}) {
  const [activeItem, setActiveItem] = useState("Profile");

  return (
    <DashboardShell
      user={dashboardData.user}
      plans={dashboardData.plans}
      teams={dashboardData.teams}
      activeItem={activeItem}
      onNavigate={setActiveItem}
      canCreatePlan={false}
      canCreateTeam={false}
    >
      <div className="dashboard-content profile-page-content">
        <div className="profile-page-heading">
          <span className="dashboard-eyebrow">ACCOUNT</span>
          <h2>Profile</h2>
          <p>Manage your personal information and appearance preferences.</p>
        </div>

        <ProfileHeader profile={profile} />

        <div className="profile-section-grid">
          <div className="profile-primary-stack">
            <ProfileInformation profile={profile} />
            <AppearanceSettings />
          </div>
          <AccountInformation profile={profile} />
        </div>
      </div>
    </DashboardShell>
  );
}

function ProfileHeader({ profile }: { profile: ProfilePageData }) {
  return (
    <section className="dashboard-panel profile-identity">
      <ProfileAvatar name={profile.name} />
      <div className="profile-identity-copy">
        <span className="dashboard-eyebrow">PROFILE</span>
        <h2>{profile.name}</h2>
        <p>{profile.email}</p>
      </div>
    </section>
  );
}

function ProfileAvatar({ name }: { name: string }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();

  return (
    <div className="profile-avatar" role="img" aria-label={`${name} initials`}>
      {initials}
    </div>
  );
}

function ProfileInformation({ profile }: { profile: ProfilePageData }) {
  const router = useRouter();
  const [name, setName] = useState(profile.name);
  const [isEditing, setIsEditing] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    const submittedName = name;

    startTransition(async () => {
      const result = await updateProfileAction({ name: submittedName });
      if (result.success) {
        setName(result.name);
        setIsEditing(false);
        setFeedback({ kind: "success", message: result.message });
        router.refresh();
      } else {
        setFeedback({ kind: "error", message: result.message });
      }
    });
  }

  return (
    <section className="dashboard-panel profile-section">
      <div className="profile-section-heading">
        <h2>Profile information</h2>
        <p>Your name is shown to teammates across Team Planner.</p>
      </div>
      {isEditing ? (
        <form className="profile-form" onSubmit={handleSubmit}>
          <label className="dashboard-form-field">
            <span>Full name</span>
            <input
              name="name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              minLength={2}
              maxLength={80}
              autoComplete="name"
              autoFocus
              required
            />
          </label>
          {feedback && (
            <p
              className={
                feedback.kind === "error"
                  ? "form-error profile-feedback"
                  : "profile-success profile-feedback"
              }
              role={feedback.kind === "error" ? "alert" : "status"}
            >
              {feedback.message}
            </p>
          )}
          <div className="profile-form-actions">
            <button
              className="button button-secondary"
              type="button"
              onClick={() => {
                setName(profile.name);
                setFeedback(null);
                setIsEditing(false);
              }}
              disabled={isPending}
            >
              Cancel
            </button>
            <button
              className="button button-primary"
              type="submit"
              disabled={isPending || name.trim() === profile.name}
            >
              {isPending ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      ) : (
        <div className="profile-name-display">
          <div className="profile-name-copy">
            <span className="dashboard-eyebrow">FULL NAME</span>
            <p className="profile-name-value">{profile.name}</p>
          </div>
          <button
            className="button button-secondary profile-edit-button"
            type="button"
            aria-label="Edit profile name"
            onClick={() => {
              setName(profile.name);
              setFeedback(null);
              setIsEditing(true);
            }}
          >
            Edit
          </button>
        </div>
      )}
      {!isEditing && feedback && (
        <p
          className={
            feedback.kind === "error"
              ? "form-error profile-feedback"
              : "profile-success profile-feedback"
          }
          role={feedback.kind === "error" ? "alert" : "status"}
        >
          {feedback.message}
        </p>
      )}
    </section>
  );
}

function AccountInformation({ profile }: { profile: ProfilePageData }) {
  return (
    <section className="dashboard-panel profile-section">
      <div className="profile-section-heading">
        <h2>Account information</h2>
        <p>Details associated with your account.</p>
      </div>
      <dl className="profile-account-list">
        <AccountDetail label="Registered email" value={profile.email} />
        <AccountDetail
          label="Email verification"
          value={profile.emailVerified ? "Verified" : "Not verified"}
        />
        <AccountDetail
          label="Account created"
          value={formatAccountDate(profile.createdAt)}
        />
        <AccountDetail
          label="Profile last updated"
          value={formatAccountDate(profile.updatedAt)}
        />
      </dl>
      <p className="profile-readonly-note">
        Email changes aren’t available from profile settings.
      </p>
    </section>
  );
}

function AccountDetail({ label, value }: { label: string; value: string }) {
  return (
    <div className="profile-account-row">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function AppearanceSettings() {
  const { preference, setPreference } = useTheme();
  const options: { value: ThemePreference; label: string; detail: string }[] = [
    { value: "light", label: "Light", detail: "Use the light theme." },
    { value: "dark", label: "Dark", detail: "Use the dark theme." },
    { value: "system", label: "System", detail: "Follow your device setting." },
  ];

  return (
    <section className="dashboard-panel profile-section profile-appearance">
      <div className="profile-section-heading">
        <h2>Appearance</h2>
        <p>Choose how Team Planner looks on this device.</p>
      </div>
      <div className="profile-theme-options" role="group" aria-label="Theme preference">
        {options.map((option) => (
          <button
            className={`profile-theme-option${preference === option.value ? " is-selected" : ""}`}
            type="button"
            key={option.value}
            aria-pressed={preference === option.value}
            onClick={() => setPreference(option.value)}
          >
            <strong>{option.label}</strong>
            <span>{option.detail}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function formatAccountDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}
