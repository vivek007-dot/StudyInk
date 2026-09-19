'use client';

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  FileText, 
  MessageSquare, 
  Layers, 
  HelpCircle, 
  PenTool, 
  BarChart2,
  Sparkles,
  BookMarked
} from "lucide-react";
import { SketchDivider } from "@/components/ui/sketch-divider";

interface SidebarProps {
  firstName: string;
  lastName: string;
  initials: string;
}

export function Sidebar({ firstName, lastName, initials }: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
    { label: "Documents", icon: FileText, href: "/dashboard/documents" },
    { label: "AI Chat", icon: MessageSquare, href: "/dashboard/chat" },
    { label: "Flashcards", icon: Layers, href: "/dashboard/flashcards" },
    { label: "Quizzes", icon: HelpCircle, href: "/dashboard/quizzes" },
    { label: "Notes", icon: PenTool, href: "/dashboard/notes" },
    { label: "Analytics", icon: BarChart2, href: "/dashboard/analytics" },
  ];

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  return (
    <aside className="w-64 bg-sidebar border-r-2 border-dashed border-sidebar-border h-screen flex flex-col fixed left-0 top-0 z-50 select-none shadow-xs">
      {/* Decorative Book Spine Stitch Line */}
      <div className="absolute left-2 top-0 bottom-0 w-px border-r border-dashed border-sidebar-border/60 pointer-events-none" />

      {/* Brand & Journal Header */}
      <div className="p-6 pb-4 flex flex-col items-center justify-center relative pl-8">
        <Image 
          src="/logo.png" 
          alt="StudyInk Logo" 
          width={180} 
          height={180} 
          className="w-38 h-auto mb-1.5 opacity-95 transition-transform hover:scale-102" 
        />
        <div className="flex items-center gap-1.5 font-handwritten text-xl text-primary -rotate-2 transform">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Study Journal</span>
        </div>
      </div>
      
      <div className="px-6 pl-8">
        <SketchDivider className="my-2 opacity-70" />
      </div>

      {/* Navigation Items styled as Bookmarked Tabs */}
      <nav className="flex-1 px-3 pl-6 mt-3 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active
                  ? "bg-card text-primary font-semibold shadow-xs border border-border/80"
                  : "text-foreground/75 hover:text-foreground hover:bg-sidebar-accent/70 border border-transparent"
              }`}
            >
              {/* Active Tab Ribbon Indicator */}
              {active && (
                <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-1.5 h-5 bg-primary rounded-r-full shadow-xs" />
              )}

              <item.icon
                className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                  active ? "text-primary" : "text-muted-foreground group-hover:text-primary"
                }`}
                strokeWidth={active ? 2.2 : 1.8}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Student Library Card at the bottom */}
      <div className="p-4 pl-6 bg-sidebar-accent/40 border-t-2 border-dashed border-sidebar-border relative overflow-hidden">
        {/* Subtle decorative background icon */}
        <div className="absolute -right-3 -bottom-3 text-sidebar-border/30 rotate-12 pointer-events-none">
          <BookMarked className="w-20 h-20" />
        </div>
        
        {/* Library Card Pill */}
        <div className="flex items-center gap-3 p-2.5 bg-card/80 dark:bg-card/50 border border-border/70 rounded-xl relative z-10 shadow-2xs">
          <div className="w-9 h-9 rounded-lg bg-primary/15 border border-primary/25 flex items-center justify-center text-primary font-bold text-sm shadow-inner">
            {initials}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-bold text-foreground truncate">{firstName} {lastName}</span>
            <span className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Active Scholar ✍️</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
