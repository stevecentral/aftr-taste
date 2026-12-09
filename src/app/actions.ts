"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { films } from "@/data/films";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export type AuthFormState = {
  error?: string;
  message?: string;
};

function getFormString(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function signUpAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  if (!isSupabaseConfigured()) {
    return { error: "Account services are not configured. See the README." };
  }

  const email = getFormString(formData, "email");
  const password = String(formData.get("password") ?? "");
  if (!email || !email.includes("@") || password.length < 8) {
    return {
      error: "Enter a valid email address and a password of at least 8 characters.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: new URL(
        "/auth/callback?next=/claim-handle",
        siteUrl,
      ).toString(),
    },
  });

  if (error) {
    console.error("AftrTaste signup failed.", error);
    return { error: "Could not create your account. Check your details and try again." };
  }

  if (data.session) {
    redirect("/claim-handle");
  }

  return {
    message:
      "Account created. Check your email to confirm it, then sign in to claim your handle.",
  };
}

export async function signInAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  if (!isSupabaseConfigured()) {
    return { error: "Account services are not configured. See the README." };
  }

  const email = getFormString(formData, "email");
  const password = String(formData.get("password") ?? "");
  if (!email || !password) {
    return { error: "Enter your email and password." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    console.error("AftrTaste sign-in failed.", error);
    return { error: "Could not sign in with those credentials." };
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    console.error("Could not verify the signed-in AftrTaste user.", userError);
    return { error: "Your session could not be verified. Please try again." };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("handle")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError) {
    console.error("Could not load the AftrTaste profile.", profileError);
    return { error: "Could not load your profile. Please try again." };
  }

  redirect(profile ? "/account" : "/claim-handle");
}

export async function claimHandleAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  if (!isSupabaseConfigured()) {
    return { error: "Account services are not configured. See the README." };
  }

  const requestedHandle = getFormString(formData, "handle")
    .normalize("NFKC")
    .toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(requestedHandle)) {
    return {
      error:
        "Use 3–20 lowercase letters, numbers, or underscores for your handle.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError?.name !== "AuthSessionMissingError" && userError) {
    console.error("Could not verify the AftrTaste session for handle claim.", userError);
    return { error: "Could not verify your account. Please sign in again." };
  }
  if (!user) {
    redirect("/sign-in");
  }

  const { data: currentProfile, error: currentProfileError } = await supabase
    .from("profiles")
    .select("handle")
    .eq("id", user.id)
    .maybeSingle();
  if (currentProfileError) {
    console.error("Could not check the AftrTaste handle claim.", currentProfileError);
    return { error: "Could not check your profile. Please try again." };
  }
  if (currentProfile) {
    redirect("/account");
  }

  const { error } = await supabase
    .from("profiles")
    .insert({ id: user.id, handle: requestedHandle });
  if (error) {
    if (error.code === "23505" || error.code === "409") {
      return { error: "That handle is already taken. Try another." };
    }
    console.error("Could not claim the AftrTaste handle.", error);
    return { error: "Could not claim your handle. Please try again." };
  }

  revalidatePath("/account");
  redirect(`/u/${requestedHandle}`);
}

export async function signOutAction() {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error("AftrTaste sign-out failed.", error);
    throw new Error("Could not sign out. Please try again.");
  }
  redirect("/sign-in");
}

export type SaveRatingResult =
  | { ok: true; rating: number | null }
  | { ok: false; message: string; signedOut?: boolean };

export async function saveAccountRating(
  stableFilmId: string,
  rating: number | null,
): Promise<SaveRatingResult> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      message: "Account services are not configured. See the README.",
    };
  }

  const film = films.find((item) => item.stableId === stableFilmId);
  if (!film) {
    return { ok: false, message: "That film is not in the AftrTaste catalog." };
  }
  if (
    rating !== null &&
    (!Number.isInteger(rating) || rating < 1 || rating > 10)
  ) {
    return { ok: false, message: "Choose a rating from 0.5 to 5 stars." };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError?.name !== "AuthSessionMissingError" && userError) {
    console.error("Could not verify the AftrTaste session for rating.", userError);
    return {
      ok: false,
      message: "Could not verify your account. Please sign in again.",
    };
  }
  if (!user) {
    return {
      ok: false,
      message: "Sign in to save ratings to your public profile.",
      signedOut: true,
    };
  }

  const mutation =
    rating === null
      ? await supabase
          .from("ratings")
          .delete()
          .eq("user_id", user.id)
          .eq("film_id", stableFilmId)
      : await supabase.from("ratings").upsert(
          {
            user_id: user.id,
            film_id: stableFilmId,
            rating,
          },
          { onConflict: "user_id,film_id" },
        );
  if (mutation.error) {
    console.error("Could not save the AftrTaste account rating.", mutation.error);
    return { ok: false, message: "Could not save your rating. Please try again." };
  }

  revalidatePath(`/films/${film.id}`);
  revalidatePath("/u/[handle]", "page");
  return { ok: true, rating };
}

