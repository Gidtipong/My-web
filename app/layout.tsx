import type { Metadata } from "next";
import { Noto_Sans_Thai, Plus_Jakarta_Sans, Prompt } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
});

const notoSansThai = Noto_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-noto-sans-thai",
});

const prompt = Prompt({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-prompt",
});

export const metadata: Metadata = {
  title: "Daily Notes — สมุดจดงานและปฏิทินประจำวัน",
  description: "เว็บสำหรับจดและติดตามงานประจำวันแยกตามวันที่และผู้ใช้งาน",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      className={`${plusJakartaSans.variable} ${notoSansThai.variable} ${prompt.variable}`}
    >
      <body className="min-h-screen bg-[#dde4f0] text-[#2b3648] antialiased selection:bg-indigo-500/20 selection:text-indigo-950">
        {children}
      </body>
    </html>
  );
}
