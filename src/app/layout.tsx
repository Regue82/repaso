import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quinto - Estudia con flashcards",
  description: "App de estudio para primaria",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full">
      <body className="min-h-full bg-slate-50 text-slate-800 antialiased">
        {children}
      </body>
    </html>
  );
}
