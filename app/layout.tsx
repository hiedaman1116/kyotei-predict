import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Disclaimer } from "./components/Disclaimer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "競艇データ予想",
  description: "公開データに基づく競艇(ボートレース)の統計的予想・的中率トラッキング",
};

export const viewport: Viewport = {
  themeColor: "#2563eb",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" style={{background: "linear-gradient(160deg, #0a1628 0%, #0c2340 40%, #0d3060 70%, #0a2050 100%)"}}>
        <div className="flex-1">{children}</div>
        <Disclaimer />
      </body>
    </html>
  );
}
