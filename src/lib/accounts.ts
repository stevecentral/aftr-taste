import "server-only";

import { notFound } from "next/navigation";
import { films } from "@/data/films";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getCurrentAccount() {
  if (!isSupabaseConfigured()) {
    return { configured: false as const };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (!user) {
    if (userError && userError.name !== "AuthSessionMissingError") {
      console.error("Could not verify the AftrTaste session.", userError);
      throw new Error("Could not verify your account. Please refresh and try again.");
    }
    return null;
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("handle")
    .eq("id", user.id)
    .maybeSingle();
  if (error) {
    console.error("Could not load the AftrTaste account.", error);
    throw new Error("Could not load your account. Please try again.");
  }

  return {
    configured: true as const,
    email: user.email ?? null,
    handle: profile?.handle ?? null,
  };
}

export async function getCurrentAccountRating(stableFilmId: string) {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (!user) {
    if (userError?.name !== "AuthSessionMissingError" && userError) {
      console.error("Could not verify the AftrTaste session.", userError);
      throw new Error("Could not verify your account. Please refresh and try again.");
    }
    return null;
  }

  const { data, error } = await supabase
    .from("ratings")
    .select("rating")
    .eq("user_id", user.id)
    .eq("film_id", stableFilmId)
    .maybeSingle();
  if (error) {
    console.error("Could not load the AftrTaste account rating.", error);
    throw new Error("Could not load your rating. Please refresh and try again.");
  }

  return data?.rating ?? null;
}

export async function getPublicProfile(handleInput: string) {
  const handle = handleInput.normalize("NFKC").toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(handle)) {
    notFound();
  }
  if (!isSupabaseConfigured()) {
    return { configured: false as const };
  }

  const supabase = await createSupabaseServerClient();
  const { data: profile, error: profileError } = await supabase
    .from("public_profiles")
    .select("handle")
    .eq("handle", handle)
    .maybeSingle();
  if (profileError) {
    console.error("Could not load the public AftrTaste profile.", profileError);
    throw new Error("Could not load this profile. Please try again.");
  }
  if (!profile) {
    notFound();
  }

  const { data: ratings, error: ratingsError } = await supabase
    .from("public_profile_ratings")
    .select("film_id,rating")
    .eq("handle", profile.handle);
  if (ratingsError) {
    console.error("Could not load public AftrTaste ratings.", ratingsError);
    throw new Error("Could not load this profile's ratings. Please try again.");
  }

  return {
    configured: true as const,
    handle: profile.handle,
    ratings: (ratings ?? []).flatMap((rating) => {
      const film = films.find((item) => item.stableId === rating.film_id);
      return film ? [{ film, rating: rating.rating }] : [];
    }),
  };
}
