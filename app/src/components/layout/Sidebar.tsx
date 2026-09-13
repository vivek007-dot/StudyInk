import Link from "next/link";
import Image from "next/image";
import { 
  LayoutDashboard, 
  FileText, 
  MessageSquare, 
  Layers, 
  HelpCircle, 
  PenTool, 
  BarChart2 
} from "lucide-react";
import { SketchDivider } from "@/components/ui/sketch-divider";
import { createClient } from "@/lib/supabase/server";

export async function Sidebar() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  const firstName = user?.user_metadata?.first_name || "Study";
  const lastName = user?.user_metadata?.last_name || "Buddy";
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

  const navItems = [
    { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
    { label: "Documents", icon: FileText, href: "/dashboard/documents" },
    { label: "AI Chat", icon: MessageSquare, href: "/dashboard/chat" },
    { label: "Flashcards", icon: Layers, href: "/dashboard/flashcards" },
    { label: "Quizzes", icon: HelpCircle, href: "/dashboard/quizzes" },
    { label: "Notes", icon: PenTool, href: "/dashboard/notes" },
    { label: "Analytics", icon: BarChart2, href: "/dashboard/analytics" },
  ];

  return (
    <aside className="w-64 bg-secondary/30 border-r-2 border-dashed border-border h-screen flex flex-col fixed left-0 top-0 z-50">
      <div className="p-6 flex flex-col items-center justify-center relative">
        <Image src="/logo.png" alt="StudyInk Logo" width={180} height={180} className="w-40 h-auto mb-2 opacity-90" />
        <p className="font-handwritten text-xl text-primary -rotate-2 transform">Study Session Active</p>
      </div>
      
      <div className="px-6">
        <SketchDivider className="my-2" />
      </div>

      <nav className="flex-1 px-4 mt-4 space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-foreground/70 hover:text-foreground hover:bg-card hover:shadow-sm border border-transparent hover:border-border transition-all"
          >
            <item.icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" strokeWidth={2} />
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="p-4 bg-secondary/50 border-t border-dashed border-border relative overflow-hidden">
        {/* Subtle doodle in background */}
        <div className="absolute -right-4 -bottom-4 text-muted-foreground/10 rotate-12 pointer-events-none">
          <PenTool className="w-24 h-24" />
        </div>
        
        <div className="flex items-center gap-3 px-3 py-2 relative z-10">
          <div className="w-9 h-9 rounded-full bg-primary/20 border-2 border-primary/30 flex items-center justify-center text-primary font-bold text-sm">
            {initials}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold">{firstName} {lastName}</span>
            <span className="text-[10px] uppercase tracking-wider font-bold text-primary/70">Premium Plan</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
