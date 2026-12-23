"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export default function RoutePageMotion({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  if (pathname === "/") return children;

  return (
    <div key={pathname} className="route-page-motion">
      {children}
    </div>
  );
}
