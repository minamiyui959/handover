import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { AppUser } from "@/lib/handover-types";

type UserRow = {
  user_id: string | number;
  user_name: string;
  email: string;
  created_at?: string | null;
};

export function toUser(row: UserRow): AppUser {
  return {
    user_id: String(row.user_id),
    user_name: row.user_name,
    email: row.email,
    created_at: row.created_at ?? "",
  };
}

export async function requireSession() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    redirect("/auth/login");
  }

  const claims = data.claims as { sub?: string; email?: string };
  const authId = String(claims.sub ?? "");
  const email = claims.email ?? "";

  const { data: byId } = await supabase
    .from("users")
    .select("user_id, user_name, email, created_at")
    .eq("user_id", authId)
    .maybeSingle();

  let profile = byId as UserRow | null;

  if (!profile && email) {
    const { data: byEmail } = await supabase
      .from("users")
      .select("user_id, user_name, email, created_at")
      .eq("email", email)
      .limit(1);
    profile = (byEmail?.[0] as UserRow | undefined) ?? null;
  }

  const user = profile ? toUser(profile) : null;

  return {
    supabase,
    authId,
    actorId: user?.user_id ?? authId,
    name: user?.user_name || (email ? email.split("@")[0] : "ユーザー"),
    email: user?.email || email,
  };
}
