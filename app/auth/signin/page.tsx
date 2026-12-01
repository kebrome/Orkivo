"use client";
import Link from "next/link";
import AuthForm from "@/components/auth/auth-form";
import PasswordField from "@/components/password-field";
import { returnType, signIn } from "@/app/actions/auth";
import { useActionState } from "react";

export default function SignInPage() {
  const [state, formAction, isPending] = useActionState<
    returnType | null,
    FormData
  >(signIn, null);
  return (
    <section className="auth-card" aria-labelledby="auth-heading">
      <div className="auth-card-heading">
        <span className="auth-kicker">WELCOME BACK</span>
        <h1 id="auth-heading">Sign in to Team Planner</h1>
        <p>Your plans are right where you left them.</p>
      </div>

      <AuthForm action={formAction}>
        <div className="form-field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            required
          />
          {state?.error?.email && (
            <p className="form-error" role="alert">
              {state.error.email}
            </p>
          )}
        </div>
        <div className="form-field">
          <label htmlFor="password">Password</label>
          <PasswordField autoComplete="current-password" />
          {state?.error?.password && (
            <p className="form-error" role="alert">
              {state.error.password}
            </p>
          )}
        </div>
        {state?.error?.auth && (
          <p className="form-error form-error-auth" role="alert">
            {state.error.auth}
          </p>
        )}
        <button
          disabled={isPending}
          className="button button-primary auth-submit"
          type="submit"
        >
          Sign In
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M4 10h12m-5-5 5 5-5 5" />
          </svg>
        </button>
      </AuthForm>

      <p className="auth-switch">
        Don&apos;t have an account? <Link href="/auth/signup">Sign up</Link>
      </p>
    </section>
  );
}
