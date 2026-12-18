"use client";

import { useFormStatus } from "react-dom";
import { Loader2, LogOut } from "lucide-react";
import { logoutAction } from "@/app/auth/actions";

function SubmitLogoutButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/80 bg-white/80 px-4 py-2 text-xs font-medium text-[#3b475c] shadow-[0_6px_18px_rgba(100,116,150,0.12)] transition hover:bg-white hover:text-[#1e293b] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          <span>กำลังออกจากระบบ...</span>
        </>
      ) : (
        <>
          <LogOut className="h-3.5 w-3.5" strokeWidth={1.8} />
          <span>ออกจากระบบ</span>
        </>
      )}
    </button>
  );
}

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <SubmitLogoutButton />
    </form>
  );
}
