"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { headers } from "next/headers";

export type SignInState = { ok?: true; error?: string } | null;

export async function signInWithMagicLink(
  _prev: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const email = formData.get("email")?.toString().trim();
  if (!email) {
    return { error: "Email is required." };
  }

  const h = await headers();
  const origin =
    h.get("x-forwarded-proto") && h.get("x-forwarded-host")
      ? `${h.get("x-forwarded-proto")}://${h.get("x-forwarded-host")}`
      : (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000");

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${origin.replace(/\/$/, "")}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return { ok: true };
}
