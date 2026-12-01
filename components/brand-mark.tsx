import Link from "next/link";

export default function BrandMark() {
  return (
    <Link className="brand-mark" href="/" aria-label="Team Planner home">
      <span className="brand-symbol" aria-hidden="true">
        <svg viewBox="0 0 28 28" fill="none">
          <rect x="3.5" y="3.5" width="14" height="14" rx="3.5" />
          <rect x="10.5" y="10.5" width="14" height="14" rx="3.5" />
          <path d="M8 8h5M15 20h5" />
        </svg>
      </span>
      <span className="brand-name">team<span>planner</span></span>
    </Link>
  );
}
