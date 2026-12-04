import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarCheck2,
  Compass,
  Flame,
  Info,
  Map,
  MessageCircleHeart,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  UserRound,
  Zap,
} from "lucide-react";
import { memo, useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import {
  getLevel,
  getProgress,
  getStreak,
  useProfile,
} from "@/lib/profile";
import { cn } from "@/lib/utils";
import { LogoMark, Wordmark } from "./Logo";
import { SystemHealthDialog } from "./SystemHealthDialog";

const NAV = [
  { href: "/", label: "Welcome", icon: Sparkles },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/roadmap", label: "Roadmap", icon: Map },
  { href: "/week", label: "This week", icon: CalendarCheck2 },
  { href: "/agent", label: "Ask agent", icon: MessageCircleHeart },
  { href: "/profile", label: "Profile", icon: UserRound },
];

/** Tabs shown in the mobile bottom bar (Profile lives in the menu). */
const TABS = NAV.filter(item => item.href !== "/profile");

function isActive(location: string, href: string) {
  return href === "/" ? location === "/" : location.startsWith(href);
}

function ThemeButton() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-soft transition hover:bg-white/10 hover:text-foreground"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ rotate: -60, opacity: 0, scale: 0.7 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          exit={{ rotate: 60, opacity: 0, scale: 0.7 }}
          transition={{ duration: 0.18 }}
        >
          {theme === "dark" ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

function ResetButton({ compact = false }: { compact?: boolean }) {
  const { reset } = useProfile();
  const [, navigate] = useLocation();
  const [asking, setAsking] = useState(false);

  if (asking) {
    return (
      <div className={cn("flex items-center gap-2", compact && "flex-col items-stretch")}>
        <button
          type="button"
          onClick={() => {
            reset();
            setAsking(false);
            navigate("/");
          }}
          className="rounded-xl bg-rose-500/90 px-3 py-2 text-xs font-bold text-white"
        >
          Yes, reset
        </button>
        <button
          type="button"
          onClick={() => setAsking(false)}
          className="rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-soft"
        >
          Keep
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setAsking(true)}
      className={cn(
        "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-soft transition hover:text-foreground",
        compact && "border border-white/10"
      )}
    >
      <RotateCcw className="h-3.5 w-3.5" />
      Reset journey
    </button>
  );
}

const Sidebar = memo(function Sidebar() {
  const [location] = useLocation();
  const { profile } = useProfile();
  // Derived values only change when the profile changes; memoizing keeps
  // sidebar re-renders cheap during chat streaming.
  const progress = useMemo(() => getProgress(profile), [profile]);
  const level = useMemo(() => getLevel(progress.xp), [progress.xp]);
  const streak = useMemo(() => getStreak(profile.activeDays), [profile.activeDays]);

  return (
    <aside
      aria-label="Journey sidebar"
      className="fixed inset-y-0 left-0 z-30 hidden w-[272px] flex-col border-r border-white/10 bg-white/[0.035] px-5 py-6 backdrop-blur-2xl lg:flex"
    >
      <Link href="/" className="flex items-center gap-3">
        <LogoMark />
        <div>
          <Wordmark />
          <p className="text-[0.68rem] font-medium text-soft">Your career co-pilot</p>
        </div>
      </Link>

      <nav className="mt-9 space-y-1.5" aria-label="Main">
        {TABS.map(item => {
          const active = isActive(location, item.href);
          return (
            <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}>
              <span
                className={cn(
                  "relative flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold transition",
                  active ? "text-white" : "text-soft hover:bg-white/5 hover:text-foreground"
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-2xl bg-gradient-to-r from-violet-600/90 to-cyan-500/60 shadow-[0_12px_30px_-14px_rgba(139,92,246,0.9)]"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                ) : null}
                <item.icon className="relative h-[18px] w-[18px]" />
                <span className="relative">{item.label}</span>
              </span>
            </Link>
          );
        })}
        <Link href="/about" aria-current={isActive(location, "/about") ? "page" : undefined}>
          <span
            className={cn(
              "mt-1 flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold transition",
              isActive(location, "/about")
                ? "bg-white/10 text-foreground"
                : "text-soft hover:bg-white/5 hover:text-foreground"
            )}
          >
            <Info className="h-[18px] w-[18px]" />
            About CareerOS
          </span>
        </Link>
      </nav>

      <div className="mt-auto space-y-4 pt-6">
        <div className="glass rounded-3xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-soft">
              Your journey
            </span>
            <span className="inline-flex items-center gap-1 text-[0.7rem] font-bold text-amber-300">
              <Flame className="h-3.5 w-3.5" /> {streak}
            </span>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 text-white shadow-lg">
              <Zap className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm font-bold">Level {level.level}</p>
              <p className="text-[0.68rem] text-soft">
                {progress.xp} XP · {progress.done}/{progress.total || 0} steps
              </p>
            </div>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-violet-500 to-amber-400"
              animate={{ width: `${level.percent}%` }}
              transition={{ duration: 0.7 }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <SystemHealthDialog />
          <ThemeButton />
          <ResetButton />
        </div>
      </div>
    </aside>
  );
});

const MobileHeader = memo(function MobileHeader() {
  const { profile } = useProfile();
  const streak = useMemo(() => getStreak(profile.activeDays), [profile.activeDays]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-white/10 bg-[color:var(--background)]/70 px-4 py-3 backdrop-blur-2xl lg:hidden">
      <Link href="/" className="flex items-center gap-2.5">
        <LogoMark className="h-8 w-8 rounded-xl" />
        <Wordmark className="text-base" />
      </Link>
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/25 bg-amber-400/10 px-2.5 py-1 text-[0.68rem] font-bold text-amber-300">
          <Flame className="h-3.5 w-3.5" /> {streak}
        </span>
        <SystemHealthDialog />
        <ThemeButton />
        <button
          type="button"
          onClick={() => setOpen(v => !v)}
          aria-label="Journey options"
          aria-expanded={open}
          aria-controls="journey-options-menu"
          className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-soft"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            id="journey-options-menu"
            className="glass-strong absolute right-4 top-16 rounded-2xl p-3"
          >
            <ResetButton compact />
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="mt-2 flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-soft"
            >
              <UserRound className="h-3.5 w-3.5" aria-hidden /> Profile &amp; resume
            </Link>
            <Link
              href="/about"
              onClick={() => setOpen(false)}
              className="mt-2 block rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-soft"
            >
              About CareerOS
            </Link>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
});

const BottomTabs = memo(function BottomTabs() {
  const [location] = useLocation();
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[color:var(--background)]/80 pb-[env(safe-area-inset-bottom)] backdrop-blur-2xl lg:hidden"
    >
      <div className="mx-auto flex max-w-lg items-stretch justify-between px-2 py-1.5">
        {TABS.map(item => {
          const active = isActive(location, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className="flex-1"
            >
              <span
                className={cn(
                  "relative flex flex-col items-center gap-1 rounded-2xl px-1 py-2 text-[0.62rem] font-semibold transition",
                  active ? "text-white" : "text-soft"
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="tab-active"
                    className="absolute inset-x-1 inset-y-0.5 rounded-2xl bg-gradient-to-b from-violet-600/80 to-cyan-500/40"
                    transition={{ type: "spring", stiffness: 400, damping: 34 }}
                  />
                ) : null}
                <item.icon className="relative h-5 w-5" />
                <span className="relative">{item.label}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
});

export function AppShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  // Every route change starts at the top, like a real app.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [location]);

  return (
    <div className="relative min-h-screen">
      <div className="bg-grid pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-violet-600 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
      >
        Skip to main content
      </a>
      <Sidebar />
      <MobileHeader />
      <main id="main-content" tabIndex={-1} aria-label="Main content" className="relative z-10 outline-none lg:pl-[272px]">
        <div className="mx-auto w-full max-w-5xl px-4 pb-28 pt-4 sm:px-6 lg:px-10 lg:pb-16 lg:pt-10">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      <BottomTabs />
    </div>
  );
}
