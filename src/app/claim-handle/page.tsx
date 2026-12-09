import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import ClaimHandleForm from "@/app/claim-handle-form";
import styles from "@/app/auth.module.css";
import { getCurrentAccount } from "@/lib/accounts";

export const metadata: Metadata = { title: "Claim your handle" };

export default function ClaimHandlePage() {
  return (
    <Suspense
      fallback={
        <main className={styles.page}>
          <p role="status">Loading account setup…</p>
        </main>
      }
    >
      <ClaimHandleContent />
    </Suspense>
  );
}

async function ClaimHandleContent() {
  const account = await getCurrentAccount();
  if (account === null) {
    redirect("/sign-in");
  }
  if (!account.configured) {
    return (
      <main className={styles.page}>
        <h1 className={styles.title}>Account setup unavailable</h1>
        <p className={styles.description}>
          Configure Supabase to sign up and claim a handle. See the README.
        </p>
      </main>
    );
  }
  if (account.handle) {
    redirect("/account");
  }

  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <h1 className={styles.title}>Claim your handle</h1>
        <p className={styles.description}>
          Choose a unique public name. You can sign in again later to finish
          setup if you leave this page.
        </p>
      </header>
      <ClaimHandleForm />
    </main>
  );
}
