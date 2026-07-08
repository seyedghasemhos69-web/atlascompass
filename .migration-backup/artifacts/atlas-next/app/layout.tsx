import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

// Root layout is a Server Component by default (no "use client" directive).
// Keep it that way — only mark a component "use client" when it needs
// browser-only APIs (state, effects, event handlers, context).
const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Atlas — Navigate your healthcare with confidence",
  description:
    "Atlas helps people find the right hospital, understand outpatient procedures, and make sense of medical reports.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${plusJakartaSans.variable} antialiased`}>{children}</body>
    </html>
  );
}
