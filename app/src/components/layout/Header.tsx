import { Search, Bell, Settings, LogOut } from "lucide-react";
import { logout } from "@/app/actions/auth";

export function Header() {
  return (
    <header className="h-20 flex items-center justify-between px-8 border-b-2 border-dashed border-border bg-background/80 backdrop-blur-md sticky top-0 z-40">
      <div className="flex items-center flex-1">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" strokeWidth={2} />
          <input 
            type="text" 
            placeholder="Search notes, flashcards..." 
            className="w-full pl-10 pr-4 py-2.5 bg-secondary/30 border-2 border-transparent focus:border-primary/30 rounded-xl text-sm outline-none transition-all placeholder:text-muted-foreground/50 font-sans"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2.5 text-muted-foreground hover:text-foreground transition-all rounded-xl hover:bg-secondary border border-transparent hover:border-border hover:shadow-sm">
          <Bell className="w-5 h-5" strokeWidth={2} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full border border-background"></span>
        </button>
        <button className="p-2.5 text-muted-foreground hover:text-foreground transition-all rounded-xl hover:bg-secondary border border-transparent hover:border-border hover:shadow-sm">
          <Settings className="w-5 h-5" strokeWidth={2} />
        </button>
        
        <form action={async () => {
          "use server";
          await logout();
        }}>
          <button type="submit" className="flex items-center gap-2 p-2.5 px-4 text-muted-foreground hover:text-destructive transition-all rounded-xl hover:bg-destructive/10 border border-transparent hover:border-destructive/20 hover:shadow-sm">
            <LogOut className="w-4 h-4" strokeWidth={2} />
            <span className="text-sm font-medium">Log out</span>
          </button>
        </form>
      </div>
    </header>
  );
}
