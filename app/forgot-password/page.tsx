import type { Metadata } from "next";
import { GlassAuthShell } from "@/components/auth/GlassAuthShell";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot Password — Daily Notes",
  description: "กรอกอีเมลเพื่อรับลิงก์ตั้งรหัสผ่านใหม่",
};

export default function ForgotPasswordPage() {
  return (
    <GlassAuthShell
      title="RESET"
      subtitle="กรอกอีเมลที่ใช้สมัครเพื่อรับลิงก์รีเซ็ตรหัสผ่าน"
    >
      <ForgotPasswordForm />
    </GlassAuthShell>
  );
}
