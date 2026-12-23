'use client';

import { cn } from "cn";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardCheck, Compass, Home, UsersRound } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const navItems = [
  { label: "Home", href: "/", icon: Home },
  { label: "Companions", href: "/companions", icon: UsersRound },
  { label: "Quiz", href: "/quiz", icon: ClipboardCheck },
  { label: "My Journey", href: "/my-journey", icon: Compass },
];

const NavItems = () => {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);

  const activeHref =
    navItems.find(({ href }) =>
      href === "/"
        ? pathname === href
        : pathname === href || pathname.startsWith(`${href}/`),
    )?.href ?? "/";

  const moveIndicator = useCallback((href: string) => {
    const nav = navRef.current;
    const item = itemRefs.current.get(href);

    if (!nav || !item) return;

    const navRect = nav.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();

    setIndicator({
      left: itemRect.left - navRect.left - nav.clientLeft,
      width: itemRect.width,
    });
  }, []);

  useEffect(() => {
    const updateIndicator = () => moveIndicator(hoveredHref ?? activeHref);
    updateIndicator();
    window.addEventListener("resize", updateIndicator);

    return () => window.removeEventListener("resize", updateIndicator);
  }, [activeHref, hoveredHref, moveIndicator]);

  const resetIndicator = () => {
    setHoveredHref(null);
    moveIndicator(activeHref);
  };

  return (
    <nav
      ref={navRef}
      className={cn(
        "navbar-links",
        indicator && "has-indicator",
        hoveredHref && "is-hovering",
      )}
      aria-label="Main navigation"
      onMouseLeave={resetIndicator}
      onBlur={(event) => {
        const nextTarget = event.relatedTarget;
        if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
          resetIndicator();
        }
      }}
    >
      {indicator && (
        <span
          className="nav-active-indicator"
          style={{ left: indicator.left, width: indicator.width }}
          aria-hidden="true"
        />
      )}
      {navItems.map(({ label, href, icon: Icon }) => {
        const isActive =
          href === "/"
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);
        const isHighlighted = hoveredHref === href || (!hoveredHref && isActive);

        return (
          <Link
            href={href}
            key={label}
            ref={(element) => {
              if (element) itemRefs.current.set(href, element);
              else itemRefs.current.delete(href);
            }}
            aria-current={isActive ? "page" : undefined}
            aria-label={label}
            className={cn("nav-item", isActive && "is-active", isHighlighted && "is-highlighted")}
            onMouseEnter={() => {
              setHoveredHref(href);
              moveIndicator(href);
            }}
            onFocus={() => {
              setHoveredHref(href);
              moveIndicator(href);
            }}
            title={label}
          >
            <Icon size={16} strokeWidth={2} aria-hidden="true" />
            <span className="nav-label">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
};

export default NavItems;