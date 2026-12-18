"use client";

import { useActionState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";
import { forgotPasswordAction, type AuthActionState } from "@/app/auth/actions";

const initialState: AuthActionState = {};

export function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(
    forgotPasswordAction,
    initialState
  );

  if (state.success) {
    return (
      <div className="space-y-5 text-center">
        <div className="rounded-2xl border border-white/85 bg-white/75 p-5 text-sm text-[#2b3648] shadow-sm">
          <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" strokeWidth={1.7} />
          <p className="mt-3 font-medium">ส่งอีเมลรีเซ็ตรหัสผ่านแล้ว</p>
          <p className="mt-1.5 text-xs leading-relaxed text-[#5d6b82]">
            {state.success}
          </p>
        </div>

        <Link
          href="/login"
          className="mx-auto flex h-11 w-48 items-center justify-center rounded-full bg-white/95 text-sm font-medium tracking-[0.14em] text-[#2b3648] shadow-[0_10px_25px_rgba(100,116,150,0.16)] transition hover:bg-white"
        >
          BACK TO LOGIN
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200/90 bg-rose-50/85 px-4 py-3 text-xs leading-relaxed text-rose-700 backdrop-blur-sm"
        >
          {state.error}
        </div>
      ) : null}

      <div>
        <label
          htmlFor="forgot-email"
          className="mb-1.5 block text-[13px] font-normal text-[#4b5870]"
        >
          Email address
        </label>
        <input
          id="forgot-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          disabled={isPending}
          className="h-11 w-full rounded-xl border border-white/90 bg-white/82 px-4 text-sm text-[#2b3648] shadow-[inset_0_1px_2px_rgba(148,163,184,0.12)] transition outline-none focus:border-slate-300/80 focus:bg-white focus:ring-4 focus:ring-white/60 disabled:opacity-60"
        />
      </div>

      <div className="pt-3">
        <button
          type="submit"
          disabled={isPending}
          className="mx-auto flex h-11 w-48 cursor-pointer items-center justify-center gap-2 rounded-full bg-white/95 text-[14px] font-medium tracking-[0.14em] text-[#2b3648] shadow-[0_10px_25px_rgba(100,116,150,0.16)] transition hover:bg-white hover:shadow-[0_14px_30px_rgba(100,116,150,0.24)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-65"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-[#4b5870]" />
              <span className="text-xs">SENDING...</span>
            </>
          ) : (
            <span>SEND LINK</span>
          )}
        </button>
      </div>

      <p className="pt-2 text-center text-xs text-[#5d6b82]">
        <Link
          href="/login"
          className="font-medium text-[#2b3648] underline decoration-slate-400/60 underline-offset-4 transition hover:text-slate-900"
        >
          กลับไปหน้าเข้าสู่ระบบ
        </Link>
      </p>
    </form>
  );
}
