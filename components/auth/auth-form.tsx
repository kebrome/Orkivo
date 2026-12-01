"use client";

type AuthAction = (formData: FormData) => void | Promise<void>;

export default function AuthForm({
  action,
  children,
}: {
  action?: AuthAction;
  children: React.ReactNode;
}) {
  return (
    <form
      className="auth-form"
      action={action}
      noValidate
      onSubmit={action ? undefined : (event) => event.preventDefault()}
    >
      {children}
    </form>
  );
}
