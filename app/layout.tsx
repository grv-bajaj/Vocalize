import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import Navbar from "@/components/Navbar";
import { ClerkProvider } from "@clerk/nextjs";
import HomeNavigationIntro from "@/components/HomeNavigationIntro";
import { Suspense } from "react";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Vocalize | AI-Powered Learning",
    template: "%s | Vocalize",
  },
  description: "Real-time AI Teaching Platform",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body className={`${bricolage.variable} antialiased`}>
        <ClerkProvider appearance={{ variables: { colorPrimary: '#fe5933'}} }>
          <Navbar />
          {children}
          <Suspense fallback={null}>
            <HomeNavigationIntro />
          </Suspense>
        </ClerkProvider>
      </body>
    </html>
  );
}
