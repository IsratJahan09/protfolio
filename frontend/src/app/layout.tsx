import type { Metadata, Viewport } from "next";
import "@fontsource-variable/unbounded";
import "@fontsource-variable/sora";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { profile } from "@/data/portfolio";

export const metadata: Metadata = {
  title: `${profile.name} — NEXORA · Interactive Portfolio`,
  description: `${profile.name}: ${profile.title}. Explore NEXORA, an open-world 3D learning universe, or view the professional portfolio directly.`,
  openGraph: {
    title: `${profile.name} — NEXORA`,
    description: "Beyond Everything We Know. A world where knowledge becomes an adventure.",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#02030a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased bg-void text-slate-100">{children}</body>
    </html>
  );
}
