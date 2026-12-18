"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  Home,
  Layers,
  LogOut,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { logoutAction } from "@/app/auth/actions";
import {
  createDailyNoteAction,
  deleteDailyNoteAction,
  toggleDailyNoteAction,
  updateDailyNoteAction,
} from "@/app/notes/actions";
import type { DailyNote, NoteColor } from "@/lib/notes/types";
import { CalendarView, formatDateKey } from "./CalendarView";
import { SettingsView } from "./SettingsView";

type PageKey = "home" | "calendar" | "settings";

interface WorkspaceShellProps {
  userEmail: string;
  userId: string;
  initialNotes: DailyNote[];
}

const PAGE_LABELS: Record<PageKey, string> = {
  home: "หน้าแรก",
  calendar: "ตารางปฏิทิน",
  settings: "ตั้งค่า",
};

export function WorkspaceShell({
  userEmail,
  userId,
  initialNotes,
}: WorkspaceShellProps) {
  const [activePage, setActivePage] = useState<PageKey>("home");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [notes, setNotes] = useState<DailyNote[]>(initialNotes);

  const todayKey = useMemo(() => formatDateKey(new Date()), []);
  const todayNotesCount = useMemo(
    () => notes.filter((n) => n.note_date === todayKey).length,
    [notes, todayKey]
  );
  const completedCount = useMemo(
    () => notes.filter((n) => n.completed).length,
    [notes]
  );

  const userInitial = useMemo(() => {
    const firstChar = userEmail.trim().charAt(0).toUpperCase();
    return firstChar || "U";
  }, [userEmail]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  }, []);

  const openSidebar = useCallback(() => {
    setIsSidebarOpen(true);
  }, []);

  const closeSidebar = useCallback(() => {
    setIsSidebarOpen(false);
  }, []);

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => !prev);
  }, []);

  useEffect(() => {
    if (isSidebarOpen) {
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isSidebarOpen) {
        closeSidebar();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.classList.remove("overflow-hidden");
    };
  }, [isSidebarOpen, closeSidebar]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleSelectPage = (page: PageKey) => {
    setActivePage(page);
    showToast(`กำลังเปิดหน้า "${PAGE_LABELS[page]}"`);
    closeSidebar();
  };

  const handleAddNote = async (
    noteDate: string,
    title: string,
    detail: string,
    color: NoteColor
  ): Promise<boolean> => {
    const result = await createDailyNoteAction({
      note_date: noteDate,
      title,
      detail,
      color,
    });

    if (result.error || !result.note) {
      showToast(result.error ?? "เกิดข้อผิดพลาดในการบันทึกโน็ต");
      return false;
    }

    setNotes((prev) => [...prev, result.note]);
    showToast(`บันทึกโน็ต "${result.note.title}" เรียบร้อย`);
    return true;
  };

  const handleUpdateNote = async (
    id: number,
    title: string,
    detail: string,
    color: NoteColor
  ): Promise<boolean> => {
    const result = await updateDailyNoteAction({
      id,
      title,
      detail,
      color,
    });

    if (result.error || !result.note) {
      showToast(result.error ?? "เกิดข้อผิดพลาดในการแก้ไขโน็ต");
      return false;
    }

    setNotes((prev) =>
      prev.map((item) => (item.id === id ? result.note : item))
    );
    showToast("อัปเดตโน็ตเรียบร้อย");
    return true;
  };

  const handleToggleNote = async (id: number): Promise<void> => {
    const target = notes.find((item) => item.id === id);
    if (!target) return;
    const nextCompleted = !target.completed;

    // Optimistic update
    setNotes((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: nextCompleted } : item
      )
    );

    const result = await toggleDailyNoteAction({
      id,
      completed: nextCompleted,
    });

    if (result.error || !result.note) {
      // Revert on failure
      setNotes((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, completed: target.completed } : item
        )
      );
      showToast(result.error ?? "ไม่สามารถอัปเดตสถานะงานได้");
      return;
    }

    setNotes((prev) =>
      prev.map((item) => (item.id === id ? result.note : item))
    );
  };

  const handleDeleteNote = async (id: number): Promise<void> => {
    const previous = notes;

    // Optimistic delete
    setNotes((prev) => prev.filter((item) => item.id !== id));

    const result = await deleteDailyNoteAction({ id });
    if (result.error) {
      setNotes(previous);
      showToast(result.error);
      return;
    }

    showToast("ลบรายการเรียบร้อย");
  };

  return (
    <div className="workspace-font min-h-screen overflow-x-hidden bg-slate-50 text-slate-800 antialiased">
      {/* Backdrop Overlay when sidebar is open */}
      <div
        onClick={closeSidebar}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-300 ${
          isSidebarOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      {/* Top Navigation Bar */}
      <header className="fixed top-0 right-0 left-0 z-50 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 shadow-xs backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Hamburger Menu Button (3 lines -> X) */}
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label="เปิดหรือปิดเมนู"
            aria-expanded={isSidebarOpen}
            aria-controls="sidebar-menu"
            className={`flex h-11 w-11 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl text-slate-700 transition-all duration-200 hover:bg-slate-100 focus:ring-2 focus:ring-indigo-500/40 focus:outline-none active:scale-95 ${
              isSidebarOpen ? "is-active" : ""
            }`}
          >
            <span className="hamburger-line line-1 block h-0.5 w-6 rounded-full bg-slate-700" />
            <span className="hamburger-line line-2 block h-0.5 w-6 rounded-full bg-slate-700" />
            <span className="hamburger-line line-3 block h-0.5 w-6 rounded-full bg-slate-700" />
          </button>

          {/* Logo & Site Title */}
          <button
            type="button"
            onClick={() => handleSelectPage("home")}
            className="group flex cursor-pointer items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-200 transition-colors group-hover:bg-indigo-700">
              <Layers className="h-5 w-5" strokeWidth={2.1} />
            </div>
            <div className="leading-tight">
              <span className="block text-base font-semibold text-slate-900 sm:text-lg">
                Daily Notes
              </span>
              <span className="hidden text-[11px] text-slate-400 sm:block">
                สมุดจดงานและปฏิทินส่วนตัว
              </span>
            </div>
          </button>
        </div>

        {/* Right Topbar Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 sm:inline-flex">
            <span className="h-2 w-2 rounded-full bg-indigo-500" />
            <span>{PAGE_LABELS[activePage]}</span>
          </span>

          <button
            type="button"
            onClick={() => showToast("คุณไม่มีการแจ้งเตือนใหม่ในขณะนี้")}
            aria-label="การแจ้งเตือน"
            className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100"
          >
            <Bell className="h-5 w-5" strokeWidth={1.8} />
            <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
          </button>
        </div>
      </header>

      {/* Slide-out Sidebar */}
      <aside
        id="sidebar-menu"
        aria-label="เมนูหลัก"
        className={`no-scrollbar fixed top-16 bottom-0 left-0 z-40 flex w-72 transform flex-col justify-between overflow-y-auto border-r border-slate-200 bg-white shadow-2xl transition-transform duration-[350ms] ease-out sm:w-80 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between px-3">
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              เมนูนำทาง
            </span>
            <button
              type="button"
              onClick={closeSidebar}
              className="cursor-pointer text-xs text-slate-400 transition-colors hover:text-indigo-600 sm:hidden"
            >
              ปิดเมนู
            </button>
          </div>

          <nav className="space-y-1.5">
            <button
              type="button"
              onClick={() => handleSelectPage("home")}
              className={`flex w-full cursor-pointer items-center gap-3.5 rounded-xl px-3.5 py-3 text-left text-sm font-medium transition-all duration-200 ${
                activePage === "home"
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Home className="h-5 w-5 shrink-0" strokeWidth={1.9} />
              <span>หน้าแรก</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectPage("calendar")}
              className={`flex w-full cursor-pointer items-center gap-3.5 rounded-xl px-3.5 py-3 text-left text-sm font-medium transition-all duration-200 ${
                activePage === "calendar"
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <CalendarDays className="h-5 w-5 shrink-0" strokeWidth={1.9} />
              <span>ตารางปฏิทิน</span>
            </button>

            <div className="my-4 border-t border-slate-100" />

            <button
              type="button"
              onClick={() => handleSelectPage("settings")}
              className={`flex w-full cursor-pointer items-center gap-3.5 rounded-xl px-3.5 py-3 text-left text-sm font-medium transition-all duration-200 ${
                activePage === "settings"
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Settings className="h-5 w-5 shrink-0" strokeWidth={1.9} />
              <span>ตั้งค่า</span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="border-t border-slate-100 bg-slate-50/60 p-4 sm:p-5">
          <div className="flex items-center gap-3 rounded-xl p-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
              {userInitial}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-800">
                บัญชีของคุณ
              </p>
              <p className="truncate text-xs text-slate-500">{userEmail}</p>
            </div>
          </div>

          <form action={logoutAction} className="mt-2 px-1">
            <button
              type="submit"
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>ออกจากระบบ</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      {activePage === "calendar" ? (
        <main className="pt-16">
          <CalendarView
            notes={notes}
            onAddNote={handleAddNote}
            onUpdateNote={handleUpdateNote}
            onToggleNote={handleToggleNote}
            onDeleteNote={handleDeleteNote}
          />
        </main>
      ) : (
        <main className="mx-auto max-w-6xl px-4 pt-24 pb-12 sm:px-6 lg:px-8">
          {activePage === "home" ? (
            <>
              {/* Welcome Hero Section */}
              <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900 p-7 text-white shadow-xl shadow-indigo-950/10 sm:p-10">
                <div className="pointer-events-none absolute -top-12 -right-12 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-12 -left-12 h-48 w-48 rounded-full bg-blue-400/20 blur-2xl" />

                <div className="relative z-10 max-w-2xl">
                  <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-indigo-100 backdrop-blur-sm">
                    ✨ ซิงค์ข้อมูลกับฐานข้อมูล Supabase เรียบร้อย
                  </span>
                  <h1 className="mb-3 text-2xl leading-snug font-bold sm:text-4xl">
                    วางแผนงานและจดโน็ตประจำวัน
                    <br className="hidden sm:block" /> แยกตามวันที่อย่างเป็นระบบ
                  </h1>
                  <p className="mb-6 text-sm leading-relaxed font-light text-indigo-100/90 sm:text-base">
                    กดปุ่มเมนู 3 ขีดที่มุมซ้ายบนเพื่อสลับไปยัง{" "}
                    <strong className="font-medium text-white">
                      ตารางปฏิทิน
                    </strong>{" "}
                    หรือ{" "}
                    <strong className="font-medium text-white">ตั้งค่า</strong>{" "}
                    ข้อมูลทั้งหมดบันทึกขึ้นฐานข้อมูลแยกเฉพาะบัญชีของคุณ
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => handleSelectPage("calendar")}
                      className="cursor-pointer rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-indigo-900 shadow-sm transition-all hover:bg-indigo-50 active:scale-95"
                    >
                      เปิดตารางปฏิทิน
                    </button>
                    <button
                      type="button"
                      onClick={openSidebar}
                      className="cursor-pointer rounded-xl border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-white/20"
                    >
                      เปิดแถบเมนูด้านข้าง
                    </button>
                  </div>
                </div>
              </section>

              {/* Section Heading */}
              <div className="mb-5 flex items-center justify-between px-1">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
                    ภาพรวมการใช้งาน
                  </h2>
                  <p className="text-sm text-slate-500">
                    สรุปสถานะงานและพื้นที่ส่วนตัวของบัญชี {userEmail}
                  </p>
                </div>
              </div>

              {/* 3 Overview Cards */}
              <section className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                <article
                  onClick={() => handleSelectPage("calendar")}
                  className="cursor-pointer rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                    <CalendarDays className="h-6 w-6" strokeWidth={1.8} />
                  </div>
                  <h3 className="mb-2 text-base font-semibold text-slate-900">
                    ตารางปฏิทินประจำวัน
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    วันนี้มี{" "}
                    <span className="font-semibold text-indigo-600">
                      {todayNotesCount} รายการ
                    </span>{" "}
                    คลิกที่การ์ดนี้หรือเลือกเมนู &ldquo;ตารางปฏิทิน&rdquo; เพื่อเลือกวันที่และจดโน็ตงาน
                  </p>
                </article>

                <article className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-6 w-6" strokeWidth={1.8} />
                  </div>
                  <h3 className="mb-2 text-base font-semibold text-slate-900">
                    ความคืบหน้างาน
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    ทำเสร็จแล้ว{" "}
                    <span className="font-semibold text-emerald-600">
                      {completedCount}
                    </span>{" "}
                    จากทั้งหมด {notes.length} รายการ บันทึกซิงค์บนคลาวด์อัตโนมัติ
                  </p>
                </article>

                <article
                  onClick={() => handleSelectPage("settings")}
                  className="cursor-pointer rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md md:col-span-2 lg:col-span-1"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
                    <ShieldCheck className="h-6 w-6" strokeWidth={1.8} />
                  </div>
                  <h3 className="mb-2 text-base font-semibold text-slate-900">
                    ข้อมูลแยกเฉพาะบุคคล (RLS)
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    เข้าสู่ระบบผ่านอีเมล{" "}
                    <span className="font-medium text-slate-800">
                      {userEmail}
                    </span>{" "}
                    เห็นและแก้ไขได้เฉพาะโน็ตของบัญชีนี้เท่านั้น
                  </p>
                </article>
              </section>

              {/* Footer Tip Card */}
              <section className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    เคล็ดลับการใช้งาน
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    คุณสามารถกดปุ่ม{" "}
                    <kbd className="rounded border border-slate-300 bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                      Esc
                    </kbd>{" "}
                    บนคีย์บอร์ดเพื่อปิดแถบเมนูหรือหน้าต่างจดโน็ตได้อย่างรวดเร็ว
                  </p>
                </div>
                <span className="shrink-0 text-xs text-slate-400">
                  © 2026 Daily Notes
                </span>
              </section>
            </>
          ) : (
            <SettingsView userEmail={userEmail} userId={userId} />
          )}
        </main>
      )}

      {/* Toast Notification */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed right-6 bottom-6 left-6 z-50 flex items-center gap-3 rounded-2xl bg-slate-900 px-4 py-3 text-white shadow-xl transition-all duration-300 sm:left-auto sm:max-w-sm ${
          toastMessage
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-24 opacity-0"
        }`}
      >
        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-indigo-400" />
        <p className="text-sm font-light">{toastMessage ?? ""}</p>
      </div>
    </div>
  );
}
