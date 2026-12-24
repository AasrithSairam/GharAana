import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GharAana · Voice-First Family Stories & Check-Ins",
  description:
    "Multilingual voice check-ins, guided family storytelling, and NFC arrival rituals powered by Sarvam AI.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#FFF9F2] text-[#2B2118] font-sans selection:bg-[#FDE2C8]">
        {children}
      </body>
    </html>
  );
}
