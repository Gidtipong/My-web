"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  NOTE_COLORS,
  type DailyNote,
  type NoteColor,
} from "@/lib/notes/types";

interface CalendarViewProps {
  notes: DailyNote[];
  onAddNote: (
    date: string,
    title: string,
    detail: string,
    color: NoteColor
  ) => Promise<boolean>;
  onUpdateNote: (
    id: number,
    title: string,
    detail: string,
    color: NoteColor
  ) => Promise<boolean>;
  onToggleNote: (id: number) => Promise<void>;
  onDeleteNote: (id: number) => Promise<void>;
}

const THAI_MONTHS = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
];

const THAI_WEEKDAYS_SHORT = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];
const THAI_WEEKDAYS_FULL = [
  "อาทิตย์",
  "จันทร์",
  "อังคาร",
  "พุธ",
  "พฤหัสบดี",
  "ศุกร์",
  "เสาร์",
];

const COLOR_STYLES: Record<
  NoteColor,
  {
    label: string;
    chip: string;
    dot: string;
    ring: string;
  }
> = {
  indigo: {
    label: "ทั่วไป",
    chip: "border-indigo-500 bg-indigo-50 text-indigo-800",
    dot: "bg-indigo-500",
    ring: "ring-indigo-500",
  },
  rose: {
    label: "ด่วน",
    chip: "border-rose-500 bg-rose-50 text-rose-800",
    dot: "bg-rose-500",
    ring: "ring-rose-500",
  },
  amber: {
    label: "นัดหมาย",
    chip: "border-amber-500 bg-amber-50 text-amber-900",
    dot: "bg-amber-500",
    ring: "ring-amber-500",
  },
  emerald: {
    label: "ส่วนตัว",
    chip: "border-emerald-500 bg-emerald-50 text-emerald-800",
    dot: "bg-emerald-500",
    ring: "ring-emerald-500",
  },
  sky: {
    label: "ไอเดีย",
    chip: "border-sky-500 bg-sky-50 text-sky-800",
    dot: "bg-sky-500",
    ring: "ring-sky-500",
  },
};

export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatThaiFullDate(dateKey: string): string {
  const date = parseDateKey(dateKey);
  const weekday = THAI_WEEKDAYS_FULL[date.getDay()];
  const day = date.getDate();
  const month = THAI_MONTHS[date.getMonth()];
  const buddhistYear = date.getFullYear() + 543;
  return `วัน${weekday}ที่ ${day} ${month} ${buddhistYear}`;
}

export function CalendarView({
  notes,
  onAddNote,
  onUpdateNote,
  onToggleNote,
  onDeleteNote,
}: CalendarViewProps) {
  const today = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => formatDateKey(today), [today]);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [activeModalDate, setActiveModalDate] = useState<string | null>(null);

  // Add form state
  const [titleInput, setTitleInput] = useState("");
  const [detailInput, setDetailInput] = useState("");
  const [colorInput, setColorInput] = useState<NoteColor>("indigo");
  const [isAdding, setIsAdding] = useState(false);
  const titleInputRef = useRef<HTMLInputElement | null>(null);

  // Edit form state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDetail, setEditDetail] = useState("");
  const [editColor, setEditColor] = useState<NoteColor>("indigo");
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Group notes by date for O(1) cell rendering
  const notesByDate = useMemo(() => {
    const map = new Map<string, DailyNote[]>();
    for (const note of notes) {
      const list = map.get(note.note_date);
      if (list) {
        list.push(note);
      } else {
        map.set(note.note_date, [note]);
      }
    }
    return map;
  }, [notes]);

  const currentMonthPrefix = useMemo(() => {
    const m = String(viewMonth + 1).padStart(2, "0");
    return `${viewYear}-${m}-`;
  }, [viewYear, viewMonth]);

  const monthNotesCount = useMemo(
    () => notes.filter((n) => n.note_date.startsWith(currentMonthPrefix)).length,
    [notes, currentMonthPrefix]
  );

  // Build 35 (5 rows) or 42 (6 rows) calendar grid
  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstDayOfMonth.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells: Array<{
      dateKey: string;
      dayNumber: number;
      inCurrentMonth: boolean;
      weekday: number;
    }> = [];

    for (let i = startWeekday - 1; i >= 0; i--) {
      const dayNumber = daysInPrevMonth - i;
      const d = new Date(viewYear, viewMonth - 1, dayNumber);
      cells.push({
        dateKey: formatDateKey(d),
        dayNumber,
        inCurrentMonth: false,
        weekday: d.getDay(),
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(viewYear, viewMonth, day);
      cells.push({
        dateKey: formatDateKey(d),
        dayNumber: day,
        inCurrentMonth: true,
        weekday: d.getDay(),
      });
    }

    const totalRows = cells.length <= 35 ? 5 : 6;
    const targetCells = totalRows * 7;
    let nextDay = 1;
    while (cells.length < targetCells) {
      const d = new Date(viewYear, viewMonth + 1, nextDay);
      cells.push({
        dateKey: formatDateKey(d),
        dayNumber: nextDay,
        inCurrentMonth: false,
        weekday: d.getDay(),
      });
      nextDay += 1;
    }

    return { cells, totalRows };
  }, [viewYear, viewMonth]);

  const modalDayNotes = useMemo(
    () => (activeModalDate ? notesByDate.get(activeModalDate) ?? [] : []),
    [activeModalDate, notesByDate]
  );

  useEffect(() => {
    if (!activeModalDate) return;

    const focusTimer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 60);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setActiveModalDate(null);
        setEditingId(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [activeModalDate]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
  };

  const openDayModal = (dateKey: string, inCurrentMonth: boolean) => {
    if (!inCurrentMonth) {
      const parsed = parseDateKey(dateKey);
      setViewYear(parsed.getFullYear());
      setViewMonth(parsed.getMonth());
    }
    setActiveModalDate(dateKey);
    setEditingId(null);
    setTitleInput("");
    setDetailInput("");
    setColorInput("indigo");
  };

  const closeDayModal = () => {
    setActiveModalDate(null);
    setEditingId(null);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeModalDate || isAdding) return;
    const trimmedTitle = titleInput.trim();
    if (!trimmedTitle) return;

    setIsAdding(true);
    try {
      const ok = await onAddNote(
        activeModalDate,
        trimmedTitle,
        detailInput.trim(),
        colorInput
      );
      if (ok) {
        setTitleInput("");
        setDetailInput("");
        titleInputRef.current?.focus();
      }
    } finally {
      setIsAdding(false);
    }
  };

  const startEdit = (item: DailyNote) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditDetail(item.detail);
    setEditColor(item.color ?? "indigo");
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId === null || isSavingEdit) return;
    const trimmed = editTitle.trim();
    if (!trimmed) return;

    setIsSavingEdit(true);
    try {
      const ok = await onUpdateNote(
        editingId,
        trimmed,
        editDetail.trim(),
        editColor
      );
      if (ok) {
        setEditingId(null);
      }
    } finally {
      setIsSavingEdit(false);
    }
  };

  return (
    <div className="flex h-[calc(100dvh-4rem)] w-full flex-col bg-white">
      {/* Compact Top Calendar Toolbar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={goToday}
            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 active:scale-95 sm:px-3.5"
          >
            วันนี้
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={goPrevMonth}
              aria-label="เดือนก่อนหน้า"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 active:scale-95"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNextMonth}
              aria-label="เดือนถัดไป"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 active:scale-95"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <h1 className="text-base font-semibold text-slate-900 sm:text-xl">
            {THAI_MONTHS[viewMonth]}{" "}
            <span className="font-medium text-indigo-600">
              {viewYear + 543}
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600 md:inline-flex">
            <CalendarIcon className="h-3.5 w-3.5 text-indigo-500" />
            <span>เดือนนี้ {monthNotesCount} โน็ต</span>
          </span>

          <button
            type="button"
            onClick={() => openDayModal(todayKey, true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white shadow-xs transition hover:bg-indigo-700 active:scale-95"
          >
            <Plus className="h-4 w-4" />
            <span>จดโน็ตวันนี้</span>
          </button>
        </div>
      </div>

      {/* Weekday Header Row */}
      <div className="grid shrink-0 grid-cols-7 border-b border-slate-200 bg-slate-50/80">
        {THAI_WEEKDAYS_FULL.map((fullDay, idx) => (
          <div
            key={fullDay}
            className={`border-r border-slate-200/70 py-2 text-center text-xs font-semibold last:border-r-0 ${
              idx === 0
                ? "text-rose-500"
                : idx === 6
                  ? "text-indigo-600"
                  : "text-slate-500"
            }`}
          >
            <span className="sm:hidden">{THAI_WEEKDAYS_SHORT[idx]}</span>
            <span className="hidden sm:inline">{fullDay}</span>
          </div>
        ))}
      </div>

      {/* Full-Screen Month Grid */}
      <div
        className={`grid min-h-0 flex-1 grid-cols-7 ${
          calendarCells.totalRows === 5 ? "grid-rows-5" : "grid-rows-6"
        }`}
      >
        {calendarCells.cells.map((cell) => {
          const isToday = cell.dateKey === todayKey;
          const dayNotes = notesByDate.get(cell.dateKey) ?? [];
          const maxVisibleNotes = calendarCells.totalRows === 5 ? 3 : 2;
          const visibleNotes = dayNotes.slice(0, maxVisibleNotes);
          const hiddenCount = dayNotes.length - visibleNotes.length;

          return (
            <div
              key={cell.dateKey}
              role="button"
              tabIndex={0}
              onClick={() => openDayModal(cell.dateKey, cell.inCurrentMonth)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openDayModal(cell.dateKey, cell.inCurrentMonth);
                }
              }}
              aria-label={`เปิดโน็ต ${formatThaiFullDate(cell.dateKey)}`}
              className={`group flex min-h-0 cursor-pointer flex-col overflow-hidden border-r border-b border-slate-200/80 p-1.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-inset sm:p-2 ${
                cell.inCurrentMonth
                  ? isToday
                    ? "bg-indigo-50/35 hover:bg-indigo-50/65"
                    : "bg-white hover:bg-slate-50/90"
                  : "bg-slate-50/60 hover:bg-slate-100/70"
              }`}
            >
              {/* Date Number Header inside Cell */}
              <div className="mb-1 flex shrink-0 items-center justify-between gap-1">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold sm:h-7 sm:w-7 sm:text-sm ${
                    isToday
                      ? "bg-indigo-600 text-white shadow-xs"
                      : cell.inCurrentMonth
                        ? cell.weekday === 0
                          ? "text-rose-500"
                          : cell.weekday === 6
                            ? "text-indigo-600"
                            : "text-slate-700"
                        : "text-slate-300"
                  }`}
                >
                  {cell.dayNumber}
                </span>

                <span className="hidden h-5 w-5 items-center justify-center rounded-md text-slate-400 opacity-0 transition group-hover:bg-indigo-100 group-hover:text-indigo-600 group-hover:opacity-100 sm:flex">
                  <Plus className="h-3.5 w-3.5" />
                </span>
              </div>

              {/* Inline Notes directly under the Date Number */}
              <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-hidden">
                {visibleNotes.map((note) => {
                  const style = COLOR_STYLES[note.color ?? "indigo"];
                  return (
                    <div
                      key={note.id}
                      title={
                        note.detail
                          ? `${note.title} — ${note.detail}`
                          : note.title
                      }
                      className={`flex items-center gap-1 truncate rounded-md border-l-2 px-1.5 py-0.5 text-[10px] leading-tight font-medium sm:text-[11px] ${
                        note.completed
                          ? "border-slate-300 bg-slate-100 text-slate-400 line-through"
                          : style.chip
                      }`}
                    >
                      {note.completed ? (
                        <Check className="h-2.5 w-2.5 shrink-0 text-emerald-500" />
                      ) : null}
                      <span className="truncate">{note.title}</span>
                    </div>
                  );
                })}

                {hiddenCount > 0 ? (
                  <span className="px-1 text-[10px] font-medium text-indigo-600 sm:text-[11px]">
                    +อีก {hiddenCount} รายการ
                  </span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {/* Day Notes Entry Modal */}
      {activeModalDate ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
          onClick={closeDayModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="day-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-6 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700">
                    {activeModalDate === todayKey ? "วันนี้" : "โน็ตประจำวัน"}
                  </span>
                  <span className="text-xs text-slate-400">
                    {modalDayNotes.length} รายการ
                  </span>
                </div>
                <h2
                  id="day-modal-title"
                  className="mt-1.5 text-lg font-semibold text-slate-900"
                >
                  {formatThaiFullDate(activeModalDate)}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeDayModal}
                aria-label="ปิดหน้าต่าง"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {/* Quick Add Form */}
              <form
                onSubmit={handleAddSubmit}
                className="space-y-3 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4"
              >
                <label
                  htmlFor="new-note-title"
                  className="block text-xs font-semibold text-indigo-900"
                >
                  เพิ่มโน็ต / งานในวันนี้
                </label>

                <input
                  ref={titleInputRef}
                  id="new-note-title"
                  type="text"
                  maxLength={200}
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  disabled={isAdding}
                  placeholder="พิมพ์ชื่องานหรือโน็ต เช่น ประชุม 10:00, ส่งงาน..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 transition outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60"
                />

                <textarea
                  rows={2}
                  maxLength={2000}
                  value={detailInput}
                  onChange={(e) => setDetailInput(e.target.value)}
                  disabled={isAdding}
                  placeholder="รายละเอียดเพิ่มเติม (ไม่บังคับ)"
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-700 placeholder-slate-400 transition outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="mr-1 text-[11px] text-slate-500">
                      สีป้าย:
                    </span>
                    {NOTE_COLORS.map((c) => {
                      const info = COLOR_STYLES[c];
                      const active = colorInput === c;
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setColorInput(c)}
                          title={info.label}
                          aria-label={`เลือกสี${info.label}`}
                          className={`h-5 w-5 cursor-pointer rounded-full transition ${info.dot} ${
                            active
                              ? `scale-110 ring-2 ${info.ring} ring-offset-2`
                              : "opacity-65 hover:opacity-100"
                          }`}
                        />
                      );
                    })}
                  </div>

                  <button
                    type="submit"
                    disabled={!titleInput.trim() || isAdding}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-indigo-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isAdding ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>กำลังบันทึก...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        <span>บันทึกโน็ต</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Notes List */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  รายการที่จดไว้ในวันนี้
                </h3>

                {modalDayNotes.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center">
                    <p className="text-sm font-medium text-slate-500">
                      ยังไม่มีโน็ตในวันนี้
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      กรอกข้อมูลด้านบนแล้วกด &ldquo;บันทึกโน็ต&rdquo; ข้อมูลจะบันทึกลงฐานข้อมูลและแสดงใต้ช่องวันที่ทันที
                    </p>
                  </div>
                ) : (
                  modalDayNotes.map((item) => {
                    const isEditing = editingId === item.id;
                    const colorInfo = COLOR_STYLES[item.color ?? "indigo"];

                    if (isEditing) {
                      return (
                        <form
                          key={item.id}
                          onSubmit={handleSaveEdit}
                          className="space-y-2.5 rounded-2xl border border-indigo-300 bg-indigo-50/30 p-3.5"
                        >
                          <input
                            type="text"
                            maxLength={200}
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            disabled={isSavingEdit}
                            autoFocus
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-400 disabled:opacity-60"
                          />
                          <textarea
                            rows={2}
                            maxLength={2000}
                            value={editDetail}
                            onChange={(e) => setEditDetail(e.target.value)}
                            disabled={isSavingEdit}
                            placeholder="รายละเอียดเพิ่มเติม"
                            className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 outline-none focus:border-indigo-400 disabled:opacity-60"
                          />
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              {NOTE_COLORS.map((c) => (
                                <button
                                  key={c}
                                  type="button"
                                  onClick={() => setEditColor(c)}
                                  className={`h-4 w-4 cursor-pointer rounded-full ${COLOR_STYLES[c].dot} ${
                                    editColor === c
                                      ? `ring-2 ${COLOR_STYLES[c].ring} ring-offset-1`
                                      : "opacity-60"
                                  }`}
                                />
                              ))}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                disabled={isSavingEdit}
                                className="cursor-pointer rounded-lg px-3 py-1.5 text-xs text-slate-500 hover:bg-slate-100"
                              >
                                ยกเลิก
                              </button>
                              <button
                                type="submit"
                                disabled={!editTitle.trim() || isSavingEdit}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                              >
                                {isSavingEdit ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : null}
                                <span>บันทึก</span>
                              </button>
                            </div>
                          </div>
                        </form>
                      );
                    }

                    return (
                      <div
                        key={item.id}
                        className={`flex items-start gap-3 rounded-2xl border p-3.5 transition ${
                          item.completed
                            ? "border-slate-100 bg-slate-50"
                            : "border-slate-200/90 bg-white hover:border-indigo-200"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onToggleNote(item.id)}
                          aria-label={
                            item.completed
                              ? "ยกเลิกสถานะเสร็จแล้ว"
                              : "ทำเครื่องหมายเสร็จแล้ว"
                          }
                          className={`mt-0.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md border transition ${
                            item.completed
                              ? "border-emerald-500 bg-emerald-500 text-white"
                              : "border-slate-300 bg-white text-transparent hover:border-indigo-500"
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                        </button>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-2 w-2 shrink-0 rounded-full ${colorInfo.dot}`}
                            />
                            <p
                              className={`text-sm font-medium break-words ${
                                item.completed
                                  ? "text-slate-400 line-through"
                                  : "text-slate-800"
                              }`}
                            >
                              {item.title}
                            </p>
                          </div>
                          {item.detail ? (
                            <p
                              className={`mt-1 pl-4 text-xs leading-relaxed break-words ${
                                item.completed
                                  ? "text-slate-400"
                                  : "text-slate-500"
                              }`}
                            >
                              {item.detail}
                            </p>
                          ) : null}
                        </div>

                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            aria-label="แก้ไขโน็ต"
                            className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteNote(item.id)}
                            aria-label="ลบโน็ต"
                            className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
