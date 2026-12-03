import { Bot, Compass, Map as MapIcon, Trophy } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useProfile, getProgress } from "@/lib/profile";

const ITEMS = [
  { href: "/", label: "Discover", icon: Compass },
  { href: "/roadmap", label: "Roadmap", icon: MapIcon },
  { href: "/opportunities", label: "Opportunities", icon: Trophy },
  { href: "/agent", label: "My Agent", icon: Bot },
];

export function BottomNav() {
  const [location] = useLocation();
  const { profile } = useProfile();
  const progress = getProgress(profile);

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(env(safe-area-inset-bottom),0.6rem)] pt-2"
    >
      <div className="app-column">
        <div className="glass-card flex items-stretch justify-between gap-1 rounded-[1.6rem] p-1.5 shadow-[0_18px_40px_-18px_rgba(45,32,110,0.5)]">
          {ITEMS.map(item => {
            const active = location === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex flex-1 flex-col items-center gap-1 rounded-[1.2rem] px-1 py-2 text-[0.66rem] font-semibold transition-all duration-200 ${
                  active
                    ? "bg-gradient-to-b from-primary to-[#7c6cf6] text-white shadow-[0_8px_18px_-8px_rgba(91,91,214,0.9)]"
                    : "text-muted-foreground hover:bg-accent/70 hover:text-foreground"
                }`}
              >
                <span className="relative">
                  <Icon className="h-[1.15rem] w-[1.15rem]" strokeWidth={active ? 2.4 : 2} />
                  {item.href === "/roadmap" && progress.done > 0 ? (
                    <span className="absolute -right-2 -top-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-amber px-1 text-[0.55rem] font-bold text-white">
                      {progress.done}
                    </span>
                  ) : null}
                </span>
                <span className="whitespace-nowrap leading-none tracking-tight">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
