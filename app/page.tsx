import { Suspense } from "react";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import BrandMark from "@/components/brand-mark";
import ThemeToggle from "@/components/theme-toggle";

const features = [
  {
    number: "01",
    title: "Personal Planning",
    description:
      "Organize your personal plans and tasks in a private workspace.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="4" y="5" width="16" height="15" rx="2" />
        <path d="M8 3v4M16 3v4M4 10h16M8 14h3M8 17h6" />
      </svg>
    ),
  },
  {
    number: "02",
    title: "Team Collaboration",
    description: "Create teams and work together on shared plans.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="9" cy="8" r="3" />
        <path d="M3.5 19v-1.5A4.5 4.5 0 0 1 8 13h2a4.5 4.5 0 0 1 4.5 4.5V19h-11Z" />
        <path d="M16 5.3a3 3 0 0 1 0 5.4M16 13h.5a4 4 0 0 1 4 4v2h-4" />
      </svg>
    ),
  },
  {
    number: "03",
    title: "Clear Responsibilities",
    description: "Give team members appropriate roles and permissions.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 3 19 6v5c0 4.4-2.9 8-7 10-4.1-2-7-5.6-7-10V6l7-3Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
];

function ProfileMenu() {
  return (
    <details className="profile-menu">
      <summary aria-label="Open account menu" title="Account">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="8" r="3.25" />
          <path d="M5.5 20v-1.25a6.5 6.5 0 0 1 13 0V20h-13Z" />
        </svg>
      </summary>
      <div className="profile-dropdown">
        <span className="dropdown-eyebrow">Your workspace</span>
        <Link href="/auth/signin">Sign In</Link>
        <Link href="/auth/signup">Sign Up</Link>
      </div>
    </details>
  );
}

function WorkspacePreview() {
  return (
    <div
      className="workspace-preview"
      aria-label="Team Planner workspace preview"
    >
      <div className="preview-topbar">
        <div className="preview-traffic" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className="preview-label">WORKSPACE</span>
        <span className="preview-avatar">A</span>
      </div>
      <div className="preview-content">
        <div className="preview-sidebar">
          <div className="preview-sidebar-brand">
            <span className="preview-brand-icon" />
            <span>Team Planner</span>
          </div>
          <div className="preview-nav-item preview-nav-active">
            <span className="preview-nav-glyph">▦</span> My plans
          </div>
          <div className="preview-nav-item">
            <span className="preview-nav-glyph">◷</span> Team plans
          </div>
          <div className="preview-sidebar-caption">YOUR TEAMS</div>
          <div className="preview-nav-item">
            <span className="preview-team-dot" /> Product team
          </div>
          <div className="preview-nav-item">
            <span className="preview-team-dot preview-team-dot-muted" /> Design
          </div>
        </div>
        <div className="preview-board">
          <div className="preview-board-heading">
            <div>
              <span className="preview-breadcrumb">Product team / Plans</span>
              <h2>Q3 launch plan</h2>
            </div>
            <span className="preview-board-menu">···</span>
          </div>
          <div className="preview-board-meta">
            <span className="preview-status-dot" /> In progress
            <span className="preview-member-stack" aria-hidden="true">
              <i>A</i>
              <i>M</i>
              <i>J</i>
            </span>
          </div>
          <div className="preview-task-list">
            <div className="preview-task preview-task-head">
              <span>Task</span>
              <span>Assignee</span>
              <span>Status</span>
            </div>
            <div className="preview-task">
              <span className="preview-task-name">
                <i className="preview-checkbox preview-checkbox-done">✓</i>
                Define launch goals
              </span>
              <span className="preview-assignee">
                <i>A</i> Alex
              </span>
              <span className="preview-task-state">Complete</span>
            </div>
            <div className="preview-task">
              <span className="preview-task-name">
                <i className="preview-checkbox" />
                Prepare project plan
              </span>
              <span className="preview-assignee">
                <i>M</i> Morgan
              </span>
              <span className="preview-task-state preview-task-state-active">
                In progress
              </span>
            </div>
            <div className="preview-task">
              <span className="preview-task-name">
                <i className="preview-checkbox" />
                Review responsibilities
              </span>
              <span className="preview-assignee">
                <i>J</i> Jamie
              </span>
              <span className="preview-task-state">To do</span>
            </div>
            <div className="preview-add-task">+ Add a task</div>
          </div>
        </div>
      </div>
      <div className="preview-caption">
        <span className="preview-caption-dot" />
        One clear view of what matters
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<LandingPageFallback />}>
      <LandingPageContent />
    </Suspense>
  );
}

function LandingPageFallback() {
  return (
    <main className="landing-page" aria-busy="true">
      <header className="site-header">
        <div className="site-header-inner">
          <BrandMark />
        </div>
      </header>
      <section className="hero-section">
        <div className="hero-copy">
          <p role="status">Checking your session...</p>
        </div>
      </section>
    </main>
  );
}

async function LandingPageContent() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session?.user.id) {
    redirect("/dashboard");
  }

  return (
    <main className="landing-page">
      <header className="site-header">
        <div className="site-header-inner">
          <BrandMark />
          <div className="header-actions">
            <ThemeToggle />
            <ProfileMenu />
          </div>
        </div>
      </header>

      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow">
            <span /> A calmer way to plan
          </span>
          <h1>
            Plan together.
            <br />
            Get things done.
          </h1>
          <p>
            Bring your personal plans and team projects into one organized
            workspace. Stay focused, coordinate responsibilities, and make
            progress together.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/auth/signup">
              Get Started
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M4 10h12m-5-5 5 5-5 5" />
              </svg>
            </Link>
            <Link className="button button-secondary" href="/auth/signin">
              Sign In
            </Link>
          </div>
          <div className="hero-note">
            <span className="hero-note-icon">✓</span>
            Made for plans that move forward
          </div>
        </div>
        <div className="hero-visual">
          <div className="visual-orbit visual-orbit-one" />
          <div className="visual-orbit visual-orbit-two" />
          <WorkspacePreview />
        </div>
      </section>

      <section className="features-section" aria-labelledby="features-heading">
        <div className="features-intro">
          <span className="section-kicker">A thoughtful workspace</span>
          <h2 id="features-heading">
            Everything in its place.
            <br />
            Everyone on the same page.
          </h2>
        </div>
        <div className="feature-grid">
          {features.map((feature) => (
            <article className="feature-item" key={feature.title}>
              <div className="feature-icon">{feature.icon}</div>
              <span className="feature-number">{feature.number}</span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="landing-footer">
        <BrandMark />
        <span>Thoughtful planning, done together.</span>
        <span className="footer-copyright">© 2026 Team Planner</span>
      </footer>
    </main>
  );
}
