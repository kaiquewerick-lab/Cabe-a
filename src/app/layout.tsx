import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "LAWLESS: Saída do Chile — DRAGON Studios",
  description: "Multiplayer open world experience by DRAGON Studios",
  icons: { icon: "/images/dragon-logo.png" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-dark-900 text-white antialiased overflow-hidden w-screen h-screen">
        {children}
      </body>
    </html>
  );
}
