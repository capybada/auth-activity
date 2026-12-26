"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { animateThemeIcon, ThemeIcon } from "./icons";
import { WinkfoldAvatar } from "./WinkfoldAvatar";
import "./site-nav.css";

const subscribe = () => () => {};

function ThemeToggleButton() {
  const { resolvedTheme, setTheme } = useTheme();
  const icon = useRef<SVGSVGElement>(null);
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const isDark = mounted && resolvedTheme === "dark";
  const label = mounted ? (isDark ? "Switch to light mode" : "Switch to dark mode") : "Toggle color theme";

  const toggle = () => {
    setTheme(isDark ? "light" : "dark");
    if (icon.current) animateThemeIcon(icon.current, !isDark);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        !e.key ||
        e.key.toLowerCase() !== "d" ||
        e.defaultPrevented ||
        e.repeat ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.shiftKey
      ) {
        return;
      }
      const target = e.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.getAttribute("contenteditable") === "true" ||
          target.closest("input, textarea, select, [contenteditable='true']"))
      ) {
        return;
      }
      setTheme((current) => (current === "dark" ? "light" : "dark"));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setTheme]);

  return (
    <button
      type="button"
      className="wf-nav-theme"
      data-theme-mode={mounted ? (isDark ? "dark" : "light") : undefined}
      onClick={toggle}
      aria-label={label}
      aria-pressed={mounted ? isDark : undefined}
      title={`${label} (D)`}
    >
      {mounted ? (
        <ThemeIcon ref={icon} className="wf-nav-theme-icon" dark={isDark} />
      ) : (
        <span className="wf-nav-theme-dot" aria-hidden="true" />
      )}
    </button>
  );
}

function WinkfoldLogo() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="-2 -1.4 42 42"
      aria-hidden="true"
      className="wf-nav-logo"
    >
      <g transform="rotate(-6 20 20)" strokeWidth="3.1" strokeLinejoin="round" strokeLinecap="round">
        <path
          d="M2 14C-.2 4.4 9.8 .9 13.1 9.1L14.1 13.1 15.3 8.3C17.1 1.4 24.5 1.9 25.5 8.8L26.1 12.8 27.9 7.5C30.1 1 39.8 3 38.1 12.6L34.8 28C32.8 37.5 23.3 38.3 19.7 30.5 15.5 38.7 6.8 37.3 5.2 28.7Z"
          fill="#ffcf42"
          stroke="#ffcf42"
        />
        <g transform="translate(13 18.6)">
          <ellipse rx="2.08" ry="3.5" fill="#252324" />
          <path d="M16.8 -2.9 11.2 .35 16.5 2.35" fill="none" stroke="#252324" />
          <path d="M3.2 5.1C4.8 7.8 8.8 7.8 10.8 4.9" fill="none" stroke="#252324" />
        </g>
      </g>
    </svg>
  );
}

function NavTab({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      className="wf-nav-tab"
      data-label={label}
      data-active={active ? "true" : undefined}
      aria-current={active ? "page" : undefined}
    >
      <span className="wf-nav-tab-label">
        <span className="wf-nav-tab-text">{label}</span>
        {active && (
          <span className="wf-nav-underline" aria-hidden="true">
            <svg viewBox="0 0 48 7" preserveAspectRatio="none">
              <path
                fill="currentColor"
                d="M1 1.5C14 4.3 32 3.8 46.4.6c1.4-.3 1.9 1.2.6 1.9C35 8 12 8.5.6 3.2c-1.1-.5-.8-2 .4-1.7Z"
              />
            </svg>
          </span>
        )}
      </span>
    </Link>
  );
}

export default function SiteNav({
  userEmail,
  userName,
}: {
  userEmail?: string | null;
  userName?: string | null;
}) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isAuthed = Boolean(userEmail);

  const navItems = isAuthed
    ? [
        { href: "/dashboard", label: "Dashboard" },
      ]
    : [
        { href: "/", label: "Home" },
        { href: "/register", label: "Register" },
        { href: "/login", label: "Sign in" },
      ];

  return (
    <header className="wf-nav" data-home={isHome ? "true" : undefined}>
      <div className="wf-nav-inner">
        <div className="wf-nav-brand-area">
          <Link href={isAuthed ? "/dashboard" : "/"} className="wf-nav-brand" aria-label="Auth Activity home">
            <WinkfoldLogo />
            <span className="wf-nav-wordmark">auth activity</span>
          </Link>
        </div>

        <nav className="wf-nav-links" aria-label="Primary">
          {navItems.map((item) => (
            <NavTab
              key={item.href}
              href={item.href}
              label={item.label}
              active={pathname === item.href}
            />
          ))}
        </nav>

        <div className="wf-nav-actions">
          {isAuthed && userEmail ? (
            <Link href="/dashboard" className="wf-nav-pill" title={userName ?? userEmail}>
              <WinkfoldAvatar name={userName || userEmail} size={22} />
              <span className="wf-nav-pill-text">{userName?.split(" ")[0] ?? "Account"}</span>
            </Link>
          ) : (
            <Link href="/register" className="wf-nav-pill">
              <span className="wf-nav-pill-dot" aria-hidden="true" />
              <span className="wf-nav-pill-text">Get started</span>
            </Link>
          )}
          <ThemeToggleButton />
        </div>
      </div>
    </header>
  );
}
