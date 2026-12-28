"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  FolderKanban,
  LayoutGrid,
  LogIn,
  Moon,
  PlaySquare,
  Search,
  Settings,
  Sun,
} from "lucide-react";
import { BrandMark } from "./brand-mark";
import { ThemeToggle } from "./theme-toggle";
import { useTheme } from "./providers/theme-provider";
import { useMemora } from "./providers/memora-provider";
import { cn } from "@/lib/utils";

const PRIMARY_NAV = [
  { href: "/", label: "Dashboard", icon: LayoutGrid },
  { href: "/dictionary", label: "Dictionary", icon: Search },
  { href: "/vocabulary", label: "My Vocabulary", icon: BookOpen },
  { href: "/collections", label: "Collections", icon: FolderKanban },
  { href: "/review", label: "Review", icon: PlaySquare, showDue: true },
  { href: "/statistics", label: "Statistics", icon: BarChart3 },
];

const SECONDARY_NAV = [
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/auth", label: "Sign in", icon: LogIn },
];

const MOBILE_NAV = [
  { href: "/", label: "Home", icon: LayoutGrid },
  { href: "/dictionary", label: "Dict", icon: Search },
  { href: "/vocabulary", label: "Words", icon: BookOpen },
  { href: "/review", label: "Review", icon: PlaySquare, showDue: true },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { dueCount } = useMemora();
  const { theme, toggleTheme } = useTheme();

  // Standalone editorial layout for Landing & Authentication pages
  const isStandalone =
    pathname.startsWith("/landing") || pathname.startsWith("/auth");
  if (isStandalone) {
    return <div className="min-h-screen bg-background text-foreground">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-background text-foreground md:grid md:grid-cols-[248px_1fr]">
      {/* Desktop Sidebar */}
      <aside className="hidden border-r border-border bg-surface px-3.5 py-5 md:sticky md:top-0 md:flex md:h-screen md:flex-col">
        <Link href="/landing" className="flex items-center gap-2.5 px-2.5 pb-6 pt-1">
          <BrandMark />
          <div>
            <div className="font-display text-[18px] font-bold leading-none tracking-[-0.025em]">
              Memora
            </div>
            <div className="mt-1 text-[11px] text-muted">Remember more.</div>
          </div>
        </Link>

        <nav className="flex flex-col gap-1" aria-label="Main navigation">
          <div className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">
            Workspace
          </div>
          {PRIMARY_NAV.map(({ href, label, icon: Icon, showDue }) => {
            const active =
              href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary-soft font-semibold text-primary"
                    : "text-muted hover:bg-surface-hover hover:text-foreground"
                )}
              >
                <Icon className="h-[17px] w-[17px]" strokeWidth={1.75} />
                <span>{label}</span>
                {showDue && dueCount > 0 ? (
                  <span className="tabular-nums ml-auto rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
                    {dueCount}
                  </span>
                ) : null}
              </Link>
            );
          })}

          <div className="mt-4 px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">
            Account
          </div>
          {SECONDARY_NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary-soft font-semibold text-primary"
                    : "text-muted hover:bg-surface-hover hover:text-foreground"
                )}
              >
                <Icon className="h-[17px] w-[17px]" strokeWidth={1.75} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-3 border-t border-border pt-4">
          <div className="rounded-[8px] border border-border bg-background/70 px-2.5 py-2 text-[11px] leading-snug text-muted">
            Demo mode — local mock data (illustrative dictionary entries).
          </div>
          <ThemeToggle />
          <div className="flex items-center gap-2.5 px-1.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary-soft text-xs font-semibold text-secondary">
              AL
            </div>
            <div className="min-w-0">
              <div className="truncate text-[13px] font-semibold leading-tight">
                Alex Lin
              </div>
              <div className="truncate text-[11.5px] text-muted">
                Learn better. Every day.
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-surface/95 px-4 py-3 backdrop-blur md:hidden">
        <Link href="/landing" className="flex items-center gap-2">
          <BrandMark className="h-7 w-7 rounded-[7px]" />
          <span className="font-display text-base font-bold">Memora</span>
        </Link>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium text-muted">
            Demo data
          </span>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-border bg-background text-foreground"
          >
            {theme === "dark" ? (
              <Moon className="h-4 w-4 text-primary" />
            ) : (
              <Sun className="h-4 w-4 text-primary" />
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1140px] px-4 pb-24 pt-6 sm:px-6 md:px-9 md:pb-14 md:pt-8">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-surface/95 px-1 py-1.5 backdrop-blur md:hidden"
      >
        {MOBILE_NAV.map(({ href, label, icon: Icon, showDue }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "relative flex flex-col items-center justify-center gap-0.5 rounded-[8px] py-1 text-[10.5px] font-medium transition-colors",
                active ? "text-primary" : "text-muted"
              )}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
              <span>{label}</span>
              {showDue && dueCount > 0 ? (
                <span className="tabular-nums absolute right-3 top-0.5 h-4 min-w-4 rounded-full bg-primary px-1 text-center text-[10px] font-semibold leading-4 text-primary-foreground">
                  {dueCount}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
