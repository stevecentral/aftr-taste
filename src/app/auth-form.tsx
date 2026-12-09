"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInAction, signUpAction } from "./actions";
import styles from "./auth.module.css";

export default function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const action = mode === "sign-in" ? signInAction : signUpAction;
  const [state, formAction, isPending] = useActionState(action, {});
  const isSignUp = mode === "sign-up";

  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <h1 className={styles.title}>
          {isSignUp ? "Create your account" : "Welcome back"}
        </h1>
        <p className={styles.description}>
          {isSignUp
            ? "Sign up to claim a handle and share your film ratings."
            : "Sign in to manage your account and public film ratings."}
        </p>
      </header>
      <form className={styles.form} action={formAction}>
        <div className={styles.field}>
          <label htmlFor={`${mode}-email`}>Email</label>
          <input
            autoComplete="email"
            id={`${mode}-email`}
            name="email"
            required
            type="email"
          />
        </div>
        <div className={styles.field}>
          <label htmlFor={`${mode}-password`}>Password</label>
          <input
            autoComplete={isSignUp ? "new-password" : "current-password"}
            id={`${mode}-password`}
            minLength={8}
            name="password"
            required
            type="password"
          />
        </div>
        {state.error && (
          <p className={styles.error} role="alert">
            {state.error}
          </p>
        )}
        {state.message && (
          <p className={styles.message} role="status">
            {state.message}
          </p>
        )}
        <button className={styles.submitButton} disabled={isPending} type="submit">
          {isPending
            ? "Please wait…"
            : isSignUp
              ? "Sign up"
              : "Sign in"}
        </button>
      </form>
      <p className={styles.switchPrompt}>
        {isSignUp ? "Already have an account?" : "New to AftrTaste?"}{" "}
        <Link href={isSignUp ? "/sign-in" : "/sign-up"}>
          {isSignUp ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </main>
  );
}
