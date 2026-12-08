import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AcademyX",
  description:
    "Sistema web para gamificação e gestão de estudos.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
