import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SKD Local Prep — Simulasi CAT & Bank Soal CPNS",
  description:
    "Aplikasi web lokal untuk latihan tryout CAT SKD CPNS (TWK, TIU, TKP), bank soal, dan pemindai buku dengan OCR.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#F8F9FA] text-[#0F172A]">
        {children}
      </body>
    </html>
  );
}
