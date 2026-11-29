"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/lib/actions";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(loginAction, {});

  return (
    <form action={formAction}>
      <p style={{ marginBottom: 12 }}>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" />
      </p>
      <p style={{ marginBottom: 12 }}>
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" />
      </p>
      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? "Memproses..." : "Login"}
      </button>
    </form>
  );
}
