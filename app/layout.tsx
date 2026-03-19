import type { Metadata } from "next";
import { Plus_Jakarta_Sans, DM_Sans } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";
import { Navbar } from "@/components/Navbar";
import { BottomNav } from "@/components/BottomNav";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-heading",
  subsets: ["latin"],
});

const dmSans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ben10 Mart | Campus Marketplace",
  description: "The campus marketplace — only for Bennett students.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={cn(
        dmSans.variable,
        jakarta.variable,
        "antialiased font-sans flex flex-col min-h-screen bg-background"
      )}>
        <Navbar />
        <main className="flex-1 pb-16 md:pb-0 relative">
          {children}
        </main>
        <BottomNav />
        <Toaster />
      </body>
    </html>
  );
}
