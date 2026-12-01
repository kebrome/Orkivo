import Link from "next/link";

import BrandMark from "@/components/brand-mark";
import ThemeToggle from "@/components/theme-toggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="auth-page">
      <header className="auth-header">
        <BrandMark />
        <ThemeToggle />
      </header>
      <div className="auth-main">{children}</div>
      <footer className="auth-footer">
        <Link href="/">← Back to home</Link>
        <span>Thoughtful planning, done together.</span>
      </footer>
    </main>
  );
}
