import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Providers } from "@/components/providers";
import { cn } from "@/lib/utils";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "LeetMate · 双人刷题打卡",
    template: "%s · LeetMate",
  },
  description: "和搭档一起坚持 LeetCode，每题一分，共同打卡，兑换你们约定的奖励。",
  applicationName: "LeetMate",
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "LeetMate · 双人刷题打卡",
    description: "双人刷题，一起坚持。",
    type: "website",
    locale: "zh_CN",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "LeetMate 双人刷题，一起坚持" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "LeetMate · 双人刷题打卡",
    description: "双人刷题，一起坚持。",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" className={cn("font-sans", geist.variable)} suppressHydrationWarning>
      <body className="min-h-dvh antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
