import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AccountProvider } from "@/components/AccountProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { GlobalModals } from "@/components/GlobalModals";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tathya Check – AI Answer Verification Platform",
  description:
    "Don't Just Trust AI. Verify It. Compare AI-generated answers with trusted government, academic, and official sources and get evidence-based reliability scores.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-[#0B0F19] font-sans text-slate-100 antialiased">
        <AccountProvider>
          <Navbar />
          <div className="flex min-h-screen flex-col lg:pl-[260px]">
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <GlobalModals />
        </AccountProvider>
      </body>
    </html>
  );
}
