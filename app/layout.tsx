import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import Script from "next/script";
import Navbar from "@/components/Navbar";
import { ClerkProvider } from "@clerk/nextjs";
import HomeFirstLoadIntro from "@/components/HomeFirstLoadIntro";
import RoutePageMotion from "@/components/RoutePageMotion";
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
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("dark font-sans", geist.variable)}
    >
      <body className={`${bricolage.variable} antialiased`}>
        <ClerkProvider appearance={{ variables: { colorPrimary: '#fe5933'}} }>
          <HomeFirstLoadIntro />
          <Navbar />
          <Suspense fallback={children}>
            <RoutePageMotion>{children}</RoutePageMotion>
          </Suspense>
        </ClerkProvider>
        <Script id="app-startup" strategy="beforeInteractive">
          {`(() => {
            const root = document.documentElement;
            const savedTheme = window.localStorage.getItem("theme");
            root.classList.toggle("dark", savedTheme !== "light");

            const introKey = "vocalize-home-intro-seen";
            const introAttribute = "data-vocalize-first-home-intro";
            const exitAttribute = "data-vocalize-first-home-intro-exiting";
            const introTimers = [];
            const clearIntroTimers = () => {
              introTimers.forEach(window.clearTimeout);
              introTimers.length = 0;
            };
            const startHomeIntro = () => {
              if (
                window.location.pathname !== "/" ||
                window.sessionStorage.getItem(introKey) === "true"
              ) {
                return;
              }

              clearIntroTimers();
              root.removeAttribute(introAttribute);
              root.removeAttribute(exitAttribute);
              void root.offsetWidth;
              window.sessionStorage.setItem(introKey, "true");
              root.setAttribute(introAttribute, "true");

              const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
              const duration = reducedMotion ? 1000 : 4000;
              if (!reducedMotion) {
                introTimers.push(
                  window.setTimeout(() => root.setAttribute(exitAttribute, "true"), duration - 280),
                );
              }
              introTimers.push(
                window.setTimeout(() => {
                  root.removeAttribute(introAttribute);
                  root.removeAttribute(exitAttribute);
                  introTimers.length = 0;
                }, duration),
              );
            };

            window.addEventListener("pagehide", () => {
              clearIntroTimers();
              window.sessionStorage.setItem(introKey, "false");
              root.removeAttribute(introAttribute);
              root.removeAttribute(exitAttribute);
            });
            window.addEventListener("pageshow", (event) => {
              if (event.persisted) startHomeIntro();
            });
            startHomeIntro();
          })();`}
        </Script>
      </body>
    </html>
  );
}
