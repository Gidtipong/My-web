"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { loginAction, type AuthActionState } from "@/app/auth/actions";

interface LoginFormProps {
  nextPath?: string;
  initialError?: string;
}

const REMEMBER_EMAIL_KEY = "daily_notes_remembered_email";
const initialState: AuthActionState = {};

export function LoginForm({ nextPath, initialError }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialError ? { error: initialError } : initialState
  );
  const [email, setEmail] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(REMEMBER_EMAIL_KEY);
      if (saved) {
        setEmail(saved);
        setRememberMe(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const handleSubmit = () => {
    try {
      if (rememberMe && email.trim()) {
        window.localStorage.setItem(REMEMBER_EMAIL_KEY, email.trim().toLowerCase());
      } else {
        window.localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }
    } catch {
      // Ignore storage access errors
    }
  };

  return (
    <form action={formAction} onSubmit={handleSubmit} className="space-y-4">
      {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}

      {state.error ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200/90 bg-rose-50/85 px-4 py-3 text-xs leading-relaxed text-rose-700 backdrop-blur-sm"
        >
          {state.error}
        </div>
      ) : null}

      {/* Email address */}
      <div>
        <label
          htmlFor="login-email"
          className="mb-1.5 block text-[13px] font-normal text-[#4b5870]"
        >
          Email address
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={isPending}
          className="h-11 w-full rounded-xl border border-white/90 bg-white/82 px-4 text-sm text-[#2b3648] shadow-[inset_0_1px_2px_rgba(148,163,184,0.12)] transition outline-none focus:border-slate-300/80 focus:bg-white focus:ring-4 focus:ring-white/60 disabled:opacity-60"
        />
      </div>

      {/* Password */}
      <div>
        <label
          htmlFor="login-password"
          className="mb-1.5 block text-[13px] font-normal text-[#4b5870]"
        >
          Password
        </label>
        <div className="relative">
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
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

      {/* Remember me & Forgot password */}
      <div className="flex items-center justify-between pt-0.5 text-[13px] text-[#4b5870]">
        <label className="inline-flex cursor-pointer items-center gap-2 select-none">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="peer sr-only"
          />
          <span className="flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border border-[#7c8aa3]/70 bg-white/55 text-[#334155] transition peer-checked:border-[#4b5870] peer-checked:bg-white/90">
            {rememberMe ? <Check className="h-3 w-3" strokeWidth={2.5} /> : null}
          </span>
          <span>Remember me</span>
        </label>

        <Link
          href="/forgot-password"
          className="text-[#4b5870] transition hover:text-[#1e293b] hover:underline hover:underline-offset-4"
        >
          Forgot password?
        </Link>
      </div>

      {/* Pill SIGN IN button */}
      <div className="pt-4">
        <button
          type="submit"
          disabled={isPending}
          className="mx-auto flex h-11 w-48 cursor-pointer items-center justify-center gap-2 rounded-full bg-white/95 text-[15px] font-medium tracking-[0.14em] text-[#2b3648] shadow-[0_10px_25px_rgba(100,116,150,0.16)] transition hover:bg-white hover:shadow-[0_14px_30px_rgba(100,116,150,0.24)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-65"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-[#4b5870]" />
              <span className="text-xs tracking-[0.12em]">SIGNING IN...</span>
            </>
          ) : (
            <span>SIGN IN</span>
          )}
        </button>
      </div>

      {/* Register link */}
      <p className="pt-2 text-center text-xs text-[#5d6b82]">
        ยังไม่มีบัญชี?{" "}
        <Link
          href="/register"
          className="font-medium text-[#2b3648] underline decoration-slate-400/60 underline-offset-4 transition hover:text-slate-900"
        >
          สมัครสมาชิกด้วยอีเมล
        </Link>
      </p>
    </form>
  );
}
