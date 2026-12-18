"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  isValidNoteColor,
  type DailyNote,
  type NoteColor,
} from "@/lib/notes/types";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const NOTE_COLUMNS =
  "id, note_date, title, detail, color, completed, created_at, updated_at";

type NoteActionResult =
  | { note: DailyNote; error?: undefined }
  | { note?: undefined; error: string };

type DeleteActionResult =
  | { ok: true; error?: undefined }
  | { ok?: undefined; error: string };

export async function createDailyNoteAction(input: {
  note_date: string;
  title: string;
  detail: string;
  color: NoteColor;
}): Promise<NoteActionResult> {
  const noteDate = input.note_date.trim();
  const title = input.title.trim();
  const detail = input.detail.trim();
  const color: NoteColor = isValidNoteColor(input.color)
    ? input.color
    : "indigo";

  if (!DATE_REGEX.test(noteDate)) {
    return { error: "รูปแบบวันที่ไม่ถูกต้อง" };
  }
  if (!title || title.length > 200) {
    return { error: "กรุณากรอกชื่องาน (ไม่เกิน 200 ตัวอักษร)" };
  }
  if (detail.length > 2000) {
    return { error: "รายละเอียดต้องไม่เกิน 2,000 ตัวอักษร" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่" };
  }

  const { data, error } = await supabase
    .from("daily_notes")
    .insert({
      user_id: user.id,
      note_date: noteDate,
      title,
      detail,
      color,
      completed: false,
    })
    .select(NOTE_COLUMNS)
    .single();

  if (error || !data) {
    return { error: "ไม่สามารถบันทึกโน็ตได้ กรุณาลองใหม่อีกครั้ง" };
  }

  revalidatePath("/");
  return { note: data as DailyNote };
}

export async function updateDailyNoteAction(input: {
  id: number;
  title: string;
  detail: string;
  color: NoteColor;
}): Promise<NoteActionResult> {
  const title = input.title.trim();
  const detail = input.detail.trim();
  const color: NoteColor = isValidNoteColor(input.color)
    ? input.color
    : "indigo";

  if (!Number.isInteger(input.id) || input.id <= 0) {
    return { error: "ไม่พบรายการโน็ตที่ต้องการแก้ไข" };
  }
  if (!title || title.length > 200) {
    return { error: "กรุณากรอกชื่องาน (ไม่เกิน 200 ตัวอักษร)" };
  }
  if (detail.length > 2000) {
    return { error: "รายละเอียดต้องไม่เกิน 2,000 ตัวอักษร" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่" };
  }

  const { data, error } = await supabase
    .from("daily_notes")
    .update({
      title,
      detail,
      color,
    })
    .eq("id", input.id)
    .eq("user_id", user.id)
    .select(NOTE_COLUMNS)
    .single();

  if (error || !data) {
    return { error: "ไม่สามารถแก้ไขโน็ตได้ กรุณาลองใหม่อีกครั้ง" };
  }

  revalidatePath("/");
  return { note: data as DailyNote };
}

export async function toggleDailyNoteAction(input: {
  id: number;
  completed: boolean;
}): Promise<NoteActionResult> {
  if (!Number.isInteger(input.id) || input.id <= 0) {
    return { error: "ไม่พบรายการโน็ต" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่" };
  }

  const { data, error } = await supabase
    .from("daily_notes")
    .update({ completed: Boolean(input.completed) })
    .eq("id", input.id)
    .eq("user_id", user.id)
    .select(NOTE_COLUMNS)
    .single();

  if (error || !data) {
    return { error: "ไม่สามารถอัปเดตสถานะงานได้" };
  }

  revalidatePath("/");
  return { note: data as DailyNote };
}

export async function deleteDailyNoteAction(input: {
  id: number;
}): Promise<DeleteActionResult> {
  if (!Number.isInteger(input.id) || input.id <= 0) {
    return { error: "ไม่พบรายการโน็ตที่ต้องการลบ" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่" };
  }

  const { error } = await supabase
    .from("daily_notes")
    .delete()
    .eq("id", input.id)
    .eq("user_id", user.id);

  if (error) {
    return { error: "ไม่สามารถลบโน็ตได้ กรุณาลองใหม่อีกครั้ง" };
  }

  revalidatePath("/");
  return { ok: true };
}
