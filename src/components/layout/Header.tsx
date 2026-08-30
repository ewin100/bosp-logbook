"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, List, Settings2, BookOpen, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { SearchBar } from "@/components/search/SearchBar";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { CategoryManager } from "@/components/event/CategoryManager";
import { useAuthStore } from "@/store/useAuthStore";

export function Header() {
  const pathname = usePathname();
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);

  const navItems = [
    { href: "/", label: "Kalender", icon: CalendarDays },
    { href: "/summary", label: "Summary", icon: List },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto max-w-7xl px-4">
          {/* Top row */}
          <div className="flex h-16 items-center justify-between gap-4">
            {/* Logo */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                <BookOpen className="h-5 w-5 text-primary-foreground" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-lg font-bold leading-tight">BOSP Log Book</h1>
                <p className="text-xs text-muted-foreground leading-tight">
                  Pencatatan Kegiatan BOSP
                </p>
              </div>
            </div>

            {/* Search */}
            <div className="flex-1 max-w-md">
              <SearchBar />
            </div>

            {/* Right side: Category + User */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Category Manager Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCategoryManager(true)}
                className="hidden sm:flex"
              >
                <Settings2 className="h-4 w-4 mr-1.5" />
                Kategori
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setShowCategoryManager(true)}
                className="sm:hidden"
              >
                <Settings2 className="h-4 w-4" />
              </Button>

              {/* User info & Logout */}
              {user && (
                <div className="flex items-center gap-2">
                  {user.photoURL && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={user.photoURL}
                      alt={user.displayName || "User"}
                      className="h-8 w-8 rounded-full border"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <span className="hidden md:block text-sm font-medium max-w-[120px] truncate">
                    {user.displayName?.split(" ")[0]}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={signOut}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    title="Keluar"
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Navigation tabs */}
          <nav className="flex gap-1 -mb-px">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors",
                    isActive
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <CategoryManager
        open={showCategoryManager}
        onOpenChange={setShowCategoryManager}
      />
    </>
  );
}
