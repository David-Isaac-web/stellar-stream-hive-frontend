"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ConnectButton } from "@/components/wallet/ConnectButton";
import { NetworkBadge } from "@/components/wallet/NetworkBadge";
import { NETWORK_NOTICE_LABEL } from "@/lib/stellar";
import { getCurrentTheme, setTheme, subscribeToThemeChanges, type Theme } from "@/lib/theme";

const LINKS = [
  { href: "/streams/new", label: "Create Stream" },
  { href: "/sending", label: "Sending" },
  { href: "/receiving", label: "Receiving" },
];

const MOBILE_MENU_ID = "mobile-nav-menu";

export function NavBar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [theme, setThemeState] = useState<Theme>("dark");
  const docsUrl = process.env.NEXT_PUBLIC_DOCS_URL;
  // On nested routes (for example /streams/new/...) the section's link keeps an active state:
  // "page" for the exact route, "true" for a route inside it.
  const currentFor = (href: string): "page" | "true" | undefined =>
    pathname === href ? "page" : pathname.startsWith(`${href}/`) ? "true" : undefined;

  useEffect(() => {
    if (!mobileOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
        toggleRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  // Resizing to the desktop layout while the drawer is open hides it: close it, and if focus was
  // inside it, move focus to a visible desktop link instead of leaving it on a hidden control.
  useEffect(() => {
    if (!mobileOpen) return;
    const query = window.matchMedia("(min-width: 768px)");
    const onChange = () => {
      if (!query.matches) return;
      const drawer = document.getElementById(MOBILE_MENU_ID);
      const focusWasInside = Boolean(drawer?.contains(document.activeElement)) || document.activeElement === toggleRef.current;
      setMobileOpen(false);
      if (focusWasInside) document.querySelector<HTMLElement>("header nav a")?.focus();
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [mobileOpen]);

  // The saved theme is read after mount (the server cannot know it) and follows changes made in
  // other open tabs.
  useEffect(() => {
    setThemeState(getCurrentTheme());
    return subscribeToThemeChanges(setThemeState);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold" onClick={() => setMobileOpen(false)}>
          <HiveLogo />
          <span className="hidden sm:inline">Stellar Stream Hive</span>
        </Link>
        {NETWORK_NOTICE_LABEL && (
          <span
            className="whitespace-nowrap rounded-full border border-warning/40 bg-warning/10 px-2 py-0.5 text-xs font-medium text-warning"
            title={`This app runs on ${NETWORK_NOTICE_LABEL}. Tokens here have no real-world value.`}
          >
            {NETWORK_NOTICE_LABEL}
          </span>
        )}

        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={currentFor(link.href)}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                currentFor(link.href) ? "bg-surface text-white" : "text-muted hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {docsUrl && (
            <a
              href={docsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-muted transition hover:text-white"
            >
              Docs
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              const next: Theme = theme === "dark" ? "light" : "dark";
              setTheme(next);
              setThemeState(next);
            }}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-border p-2 text-xs text-muted hover:text-white"
          >
            {theme === "dark" ? "Light" : "Dark"}
          </button>
          <NetworkBadge />
          <ConnectButton />
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-border p-2 text-muted hover:text-white md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            aria-controls={MOBILE_MENU_ID}
          >
            {mobileOpen ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 6h18M3 12h18M3 18h18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav id={MOBILE_MENU_ID} className="flex flex-col gap-1 border-t border-border px-4 py-3 md:hidden">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              aria-current={currentFor(link.href)}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                currentFor(link.href) ? "bg-surface text-white" : "text-muted hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {docsUrl && (
            <a
              href={docsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition hover:text-white"
            >
              Docs
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </nav>
      )}
    </header>
  );
}

function HiveLogo() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      className="text-primary"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M12 2 20 6.5v9L12 20 4 15.5v-9L12 2Z" />
      <path d="M12 8 16 10v4l-4 2-4-2v-4l4-2Z" />
    </svg>
  );
}
