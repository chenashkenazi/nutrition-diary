import type { Metadata, Viewport } from "next";
import { Rubik } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import PWARegister from "@/components/PWARegister";

const rubik = Rubik({
  subsets: ["hebrew", "latin"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-rubik",
});

export const metadata: Metadata = {
  title: "יומן אוכל",
  description: "יומן אוכל אישי לניהול קלוריות ומקרו-נוטריינטים",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "יומן אוכל",
  },
};

export const viewport: Viewport = {
  themeColor: "#8b5cf6",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl">
      <body className={`${rubik.variable} ${rubik.className} antialiased bg-[#f5f5f7]`}>
        <PWARegister />
        <div id="main-content" className="min-h-screen">
          {children}
        </div>
        <BottomNav />
      </body>
    </html>
  );
}
