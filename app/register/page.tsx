import type { Metadata } from "next";
import { GlassAuthShell } from "@/components/auth/GlassAuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Register — Daily Notes",
  description: "สมัครสมาชิกด้วยอีเมลเพื่อแยกเก็บโน็ตและรายการงานประจำวันของคุณ",
};

export default function RegisterPage() {
  return (
    <GlassAuthShell title="REGISTER" subtitle="สมัครสมาชิกด้วยอีเมลเท่านั้น">
      <RegisterForm />
    </GlassAuthShell>
  );
}
