import Link from "next/link";
import { Search, Settings, LogOut, Coffee } from "lucide-react";
import { logout } from "@/app/actions/auth";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export function Header() {
  return (
    <header className="h-20 flex items-center justify-between px-8 border-b-2 border-dashed border-border bg-background/85 backdrop-blur-md sticky top-0 z-40">
      {/* Journal Search Bar */}
      <div className="flex items-center flex-1 max-w-md">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" strokeWidth={2} />
          <input 
            type="text" 
            placeholder="Search your notes, study sets, concepts..." 
            className="w-full pl-10 pr-4 py-2.5 bg-card/80 dark:bg-card/40 border border-border focus:border-primary/50 focus:ring-2 focus:ring-primary/15 rounded-xl text-sm outline-none transition-all placeholder:text-muted-foreground/60 font-sans shadow-2xs"
          />
        </div>
      </div>

      {/* Right Controls: Ambient Status & Actions */}
      <div className="flex items-center gap-3">
        {/* Cozy Study Streak Pill */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-secondary/80 border border-border/80 rounded-full text-xs text-foreground/85 font-medium shadow-2xs">
          <Coffee className="w-3.5 h-3.5 text-primary" />
          <span>Study Mode Active</span>
        </div>

        {/* Quick Theme Toggle */}
        <ThemeToggle />

        <Link
          href="/dashboard/settings"
          className="p-2.5 text-muted-foreground hover:text-foreground transition-all rounded-xl hover:bg-secondary/80 border border-transparent hover:border-border hover:shadow-2xs"
          title="Settings"
        >
          <Settings className="w-4 h-4" strokeWidth={2} />
        </Link>
        
        <form action={async () => {
          "use server";
          await logout();
        }}>
          <button
            type="submit"
            className="flex items-center gap-2 p-2 px-3.5 text-muted-foreground hover:text-destructive transition-all rounded-xl hover:bg-destructive/10 border border-transparent hover:border-destructive/20 hover:shadow-2xs"
          >
            <LogOut className="w-4 h-4" strokeWidth={2} />
            <span className="text-xs font-medium">Log out</span>
          </button>
        </form>
      </div>
    </header>
  );
}
