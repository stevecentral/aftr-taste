"use client";

import { useActionState } from "react";
import { claimHandleAction } from "./actions";
import styles from "./auth.module.css";

export default function ClaimHandleForm() {
  const [state, formAction, isPending] = useActionState(claimHandleAction, {});

  return (
    <form className={styles.form} action={formAction}>
      <div className={styles.field}>
        <label htmlFor="handle">Public handle</label>
        <input
          autoComplete="username"
          id="handle"
          maxLength={20}
          minLength={3}
          name="handle"
          pattern="[A-Za-z0-9_]{3,20}"
          placeholder="your_handle"
          required
        />
        <span className={styles.hint}>
          3–20 letters, numbers, or underscores. Your handle is public.
        </span>
      </div>
      {state.error && (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      )}
      <button className={styles.submitButton} disabled={isPending} type="submit">
        {isPending ? "Claiming…" : "Claim handle"}
      </button>
    </form>
  );
}
