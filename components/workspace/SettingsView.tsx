"use client";

import Link from "next/link";
import { KeyRound, LogOut, Mail, ShieldCheck, UserCheck } from "lucide-react";
import { logoutAction } from "@/app/auth/actions";

interface SettingsViewProps {
  userEmail: string;
  userId: string;
}

export function SettingsView({ userEmail, userId }: SettingsViewProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">ตั้งค่า</h1>
        <p className="mt-1 text-sm text-slate-500">
          จัดการข้อมูลบัญชีและความปลอดภัยการเข้าสู่ระบบของคุณ
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Account Info Card */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                ข้อมูลบัญชีผู้ใช้
              </h2>
              <p className="text-xs text-slate-500">
                ข้อมูลโน็ตและปฏิทินจะแยกเก็บเฉพาะบัญชีนี้
              </p>
            </div>
          </div>

          <dl className="space-y-3 rounded-xl bg-slate-50 p-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-2 text-slate-500">
                <Mail className="h-4 w-4 text-slate-400" />
                <span>อีเมลที่ล็อคอิน</span>
              </dt>
              <dd className="truncate font-medium text-slate-800">{userEmail}</dd>
            </div>

            <div className="h-px bg-slate-200/70" />

            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">รหัสผู้ใช้ (User ID)</dt>
              <dd
                title={userId}
                className="font-mono text-xs text-slate-600"
              >
                {userId.slice(0, 8)}...{userId.slice(-4)}
              </dd>
            </div>

            <div className="h-px bg-slate-200/70" />

            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">รูปแบบการยืนยันตัวตน</dt>
              <dd className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                ผ่านอีเมลเท่านั้น
              </dd>
            </div>
          </dl>
        </section>

        {/* Security & Logout Card */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  ความปลอดภัยและการใช้งาน
                </h2>
                <p className="text-xs text-slate-500">
                  เปลี่ยนรหัสผ่านหรือออกจากระบบบนอุปกรณ์นี้
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <Link
                href="/reset-password"
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50/40 hover:text-indigo-700"
              >
                <span>เปลี่ยนรหัสผ่านใหม่</span>
                <span className="text-xs text-slate-400">ไปหน้าตั้งรหัสผ่าน →</span>
              </Link>
            </div>
          </div>

          <form action={logoutAction} className="mt-6 border-t border-slate-100 pt-5">
            <button
              type="submit"
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700 transition hover:bg-rose-100 active:scale-[0.99]"
            >
              <LogOut className="h-4 w-4" />
              <span>ออกจากระบบ</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
