import type { Metadata } from "next";
import { GlassAuthShell } from "@/components/auth/GlassAuthShell";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Set New Password — Daily Notes",
  description: "ตั้งรหัสผ่านใหม่สำหรับบัญชีของคุณ",
};

export default function ResetPasswordPage() {
  return (
    <GlassAuthShell title="NEW PASSWORD" subtitle="กรุณากำหนดรหัสผ่านใหม่">
      <ResetPasswordForm />
    </GlassAuthShell>
  );
}
