import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentAccount } from "@/lib/accounts";
import { signOutAction } from "@/app/actions";
import styles from "@/app/auth.module.css";

export const metadata: Metadata = { title: "Your account" };

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <main className={styles.page}>
          <p role="status">Loading your account…</p>
        </main>
      }
    >
      <AccountContent />
    </Suspense>
  );
}

async function AccountContent() {
  const account = await getCurrentAccount();
  if (account === null) {
    redirect("/sign-in");
  }
  if (!account.configured) {
    return (
      <main className={styles.page}>
        <h1 className={styles.title}>Account services unavailable</h1>
        <p className={styles.description}>
          Configure Supabase to use account features. See the README.
        </p>
      </main>
    );
  }

  if (!account.handle) {
    return (
      <main className={styles.page}>
        <h1 className={styles.title}>Finish setting up your account</h1>
        <p className={styles.description}>
          Claim a unique handle before publishing ratings.
        </p>
        <Link className={styles.accountLink} href="/claim-handle">
          Claim a handle
        </Link>
        <form action={signOutAction}>
          <button className={styles.secondaryButton} type="submit">
            Sign out
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <h1 className={styles.title}>Your account</h1>
        <p className={styles.description}>
          Signed in as {account.email ?? "your account"}.
        </p>
      </header>
      <p className={styles.description}>
        Your public profile:{" "}
        <Link className={styles.accountLink} href={`/u/${account.handle}`}>
          /u/{account.handle}
        </Link>
      </p>
      <form action={signOutAction}>
        <button className={styles.secondaryButton} type="submit">
          Sign out
        </button>
      </form>
    </main>
  );
}
