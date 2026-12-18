"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { updatePasswordAction, type AuthActionState } from "@/app/auth/actions";

const initialState: AuthActionState = {};

export function ResetPasswordForm() {
  const [state, formAction, isPending] = useActionState(
    updatePasswordAction,
    initialState
  );
  const [showPassword, setShowPassword] = useState(false);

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
          htmlFor="reset-password"
          className="mb-1.5 block text-[13px] font-normal text-[#4b5870]"
        >
          New password
        </label>
        <div className="relative">
          <input
            id="reset-password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            minLength={6}
            autoComplete="new-password"
            disabled={isPending}
            className="h-11 w-full rounded-xl border border-white/90 bg-white/82 py-2 pr-11 pl-4 text-sm text-[#2b3648] shadow-[inset_0_1px_2px_rgba(148,163,184,0.12)] transition outline-none focus:border-slate-300/80 focus:bg-white focus:ring-4 focus:ring-white/60 disabled:opacity-60"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
            className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[#5b687e] transition hover:text-[#2b3648]"
          >
            {showPassword ? (
              <EyeOff className="h-[18px] w-[18px]" strokeWidth={1.6} />
            ) : (
              <Eye className="h-[18px] w-[18px]" strokeWidth={1.6} />
            )}
          </button>
        </div>
      </div>

      <div>
        <label
          htmlFor="reset-confirm-password"
          className="mb-1.5 block text-[13px] font-normal text-[#4b5870]"
        >
          Confirm new password
        </label>
        <input
          id="reset-confirm-password"
          name="confirmPassword"
          type={showPassword ? "text" : "password"}
          required
          minLength={6}
          autoComplete="new-password"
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
              <span className="text-xs">SAVING...</span>
            </>
          ) : (
            <span>SAVE</span>
          )}
        </button>
      </div>
    </form>
  );
}
