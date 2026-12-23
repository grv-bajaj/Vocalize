import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sentry Diagnostics",
};

export default function SentryExampleLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
