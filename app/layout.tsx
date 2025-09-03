import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "GEP Art — Inpaint UI",
  description: "Чёрно‑розовый UI для inpaint API на Hugging Face",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}