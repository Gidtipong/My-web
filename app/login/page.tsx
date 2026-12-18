import type { Metadata } from "next";
import { GlassAuthShell } from "@/components/auth/GlassAuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Login — Daily Notes",
  description: "เข้าสู่ระบบด้วยอีเมลเพื่อดูและจัดการโน็ตประจำวันของคุณ",
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string; error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const initialError =
    params.error === "auth_callback_failed"
      ? "ลิงก์ยืนยันหมดอายุหรือไม่ถูกต้อง กรุณาลองเข้าสู่ระบบอีกครั้ง"
      : undefined;

  return (
    <GlassAuthShell title="LOGIN">
      <LoginForm nextPath={params.next} initialError={initialError} />
    </GlassAuthShell>
  );
}
