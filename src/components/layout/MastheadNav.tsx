"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useThemePolarity } from "@/components/providers/ThemeProvider";

interface MastheadNavProps {
  fullName: string;
}

const NAV_ITEMS = [
  { id: "home", label: "Home", href: "/" },
  { id: "projects", label: "Selected Work", href: "/projects" },
  { id: "journey", label: "Journey", href: "/journey" },
  { id: "competitions", label: "Competitions", href: "/#competitions" },
  { id: "about", label: "About", href: "/#about" },
  { id: "resume", label: "Résumé", href: "/resume" },
  { id: "contact", label: "Contact", href: "/#contact" },
] as const;

export function MastheadNav({ fullName }: MastheadNavProps) {
  const pathname = usePathname() ?? "/";
  const { polarity, togglePolarity } = useThemePolarity();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHomeSection, setActiveHomeSection] = useState<string>("home");
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (pathname !== "/") return;

    const observedIds = ["projects", "competitions", "about", "contact"];
    const elements = observedIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          setActiveHomeSection(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: 0.05 }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    const handleTop = () => {
      if (window.scrollY < 180) {
        setActiveHomeSection("home");
      }
    };
    window.addEventListener("scroll", handleTop, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleTop);
    };
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const isNavItemActive = (itemId: string): boolean => {
    if (pathname === "/projects" || pathname.startsWith("/projects/")) {
      return itemId === "projects";
    }
    if (pathname === "/journey") {
      return itemId === "journey";
    }
    if (pathname === "/resume") {
      return itemId === "resume";
    }
    if (pathname === "/") {
      return activeHomeSection === itemId;
    }
    return false;
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-hairline bg-canvas/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8 lg:px-12">
        <Link
          href="/"
          className="group flex min-h-[44px] items-center gap-3 text-ink"
          onClick={() => setMobileOpen(false)}
        >
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 shrink-0 bg-accent-signal transition-transform group-hover:scale-110"
          />
          <span className="flex flex-col leading-none">
            <span className="text-sm font-semibold tracking-tight sm:text-base">
              {fullName}
            </span>
            <span className="tabular-telemetry mt-0.5 text-[10px] tracking-wider whitespace-nowrap text-ink-muted uppercase sm:tracking-widest">
              ARYAN SOGANI // PORTFOLIO
            </span>
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavItemActive(item.id);
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors xl:px-3 ${
                  active
                    ? "text-accent"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                <span>{item.label}</span>
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute right-3 bottom-1 left-3 h-[2px] bg-accent-signal"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={togglePolarity}
            aria-pressed={polarity === "dark"}
            aria-label={`Switch theme polarity (currently ${polarity === "light" ? "Archival Light" : "Obsidian Dark"})`}
            className="inline-flex min-h-[44px] items-center border border-hairline bg-surface px-3 py-1.5 tabular-telemetry text-xs font-medium text-ink transition-colors hover:border-hairline-strong hover:bg-subtle"
          >
            <span
              aria-hidden="true"
              className="mr-2 inline-block h-2 w-2 rounded-full border border-hairline-strong bg-accent-signal"
            />
            <span className="hidden sm:inline">
              {polarity === "light" ? "Light" : "Dark"}
            </span>
            <span className="sm:hidden">
              {polarity === "light" ? "LGT" : "DRK"}
            </span>
          </button>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-hairline-strong bg-surface px-3 tabular-telemetry text-xs font-medium text-ink transition-colors hover:bg-subtle lg:hidden"
          >
            {mobileOpen ? "CLOSE" : "MENU"}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <nav
          id="mobile-navigation-drawer"
          aria-label="Mobile navigation"
          className="border-t border-hairline bg-canvas px-5 py-4 sm:px-8 lg:hidden"
        >
          <ul className="divide-y divide-hairline border border-hairline bg-surface">
            {NAV_ITEMS.map((item, idx) => {
              const active = isNavItemActive(item.id);
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-[48px] items-center justify-between px-4 py-3 text-sm font-medium transition-colors ${
                      active
                        ? "bg-accent-soft/50 text-accent"
                        : "text-ink hover:bg-subtle"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="tabular-telemetry text-xs text-ink-muted">
                      0{idx + 1}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
