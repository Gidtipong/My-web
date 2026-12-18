export type NoteColor = "indigo" | "rose" | "amber" | "emerald" | "sky";

export const NOTE_COLORS: NoteColor[] = [
  "indigo",
  "rose",
  "amber",
  "emerald",
  "sky",
];

export interface DailyNote {
  id: number;
  note_date: string; // YYYY-MM-DD
  title: string;
  detail: string;
  color: NoteColor;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export function isValidNoteColor(value: string): value is NoteColor {
  return NOTE_COLORS.includes(value as NoteColor);
}
