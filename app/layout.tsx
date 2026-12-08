import type { Metadata } from "next";
import { rounded } from "@/theme/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Roamies",
  description: "Plan a trip everyone can actually go on.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={rounded.variable}>
      <body className="min-h-dvh bg-cream font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
