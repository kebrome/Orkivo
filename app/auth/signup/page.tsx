"use client";
import Link from "next/link";
import AuthForm from "@/components/auth/auth-form";
import PasswordField from "@/components/password-field";
import { returnType, signUp } from "@/app/actions/auth";
import { useActionState } from "react";
export default function SignUpPage() {
  const [state, formAction, isPending] = useActionState<
    returnType | null,
    FormData
  >(signUp, null);
  return (
    <section className="auth-card" aria-labelledby="auth-heading">
      <div className="auth-card-heading">
        <span className="auth-kicker">START YOUR WORKSPACE</span>
        <h1 id="auth-heading">Create your account</h1>
        <p>A little more organized starts here.</p>
      </div>

      <AuthForm action={formAction}>
        <div className="form-field">
          <label htmlFor="name">Name</label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            required
          />
          {state?.error?.name && (
            <p className="form-error" role="alert">
              {state.error.name}
            </p>
          )}
        </div>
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
          <PasswordField autoComplete="new-password" />
          {state?.error?.password && (
            <p className="form-error" role="alert">
              {state.error.password}
            </p>
          )}
        </div>
        {state?.error?.auth && (
          <p className="form-error form-error-auth " role="alert">
            {state.error.auth}
          </p>
        )}
        <button
          className="button button-primary auth-submit"
          type="submit"
          disabled={isPending}
        >
          Create Account
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M4 10h12m-5-5 5 5-5 5" />
          </svg>
        </button>
      </AuthForm>

      <p className="auth-switch">
        Already have an account? <Link href="/auth/signin">Sign in</Link>
      </p>
    </section>
  );
}
