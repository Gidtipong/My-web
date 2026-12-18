import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { DailyNote } from "@/lib/notes/types";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: notesData } = await supabase
    .from("daily_notes")
    .select(
      "id, note_date, title, detail, color, completed, created_at, updated_at"
    )
    .eq("user_id", user.id)
    .order("note_date", { ascending: true })
    .order("created_at", { ascending: true });

  const initialNotes = (notesData ?? []) as DailyNote[];

  return (
    <WorkspaceShell
      userEmail={user.email ?? "ไม่ระบุอีเมล"}
      userId={user.id}
      initialNotes={initialNotes}
    />
  );
}
