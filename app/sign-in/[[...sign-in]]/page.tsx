import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function page() {
  return (
    <Suspense fallback={null}>
      <main className="flex items-center justify-center">
        <SignIn />
      </main>
    </Suspense>
  );
}