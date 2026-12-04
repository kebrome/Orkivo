import { Suspense } from "react";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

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
      <div className="auth-main">
        <Suspense
          fallback={
            <section className="auth-card" aria-busy="true" role="status">
              Checking your session...
            </section>
          }
        >
          <RedirectAuthenticatedUsers>{children}</RedirectAuthenticatedUsers>
        </Suspense>
      </div>
      <footer className="auth-footer">
        <Link href="/">← Back to home</Link>
        <span>Thoughtful planning, done together.</span>
      </footer>
    </main>
  );
}

async function RedirectAuthenticatedUsers({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session?.user.id) {
    redirect("/dashboard");
  }

  return children;
}
