import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Sparkles } from "lucide-react";

interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ElementType;
  title: string;
  description: string;
  action?: ReactNode;
  studyTip?: string;
  tapeColor?: 'amber' | 'emerald' | 'rose' | 'blue';
}

export function EmptyState({
  icon: Icon = Sparkles,
  title,
  description,
  action,
  studyTip,
  tapeColor = 'amber',
  className,
  ...props
}: EmptyStateProps) {
  const tapeClass = 
    tapeColor === 'emerald' ? 'washi-tape-emerald' :
    tapeColor === 'rose' ? 'washi-tape-rose' :
    tapeColor === 'blue' ? 'washi-tape-blue' :
    'washi-tape-amber';

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 md:p-12 text-center border-2 border-dashed border-border/90 rounded-3xl bg-card/60 backdrop-blur-xs relative overflow-hidden shadow-xs",
        className
      )}
      {...props}
    >
      {/* Decorative Washi Tape Pin at Top */}
      <div className={cn("absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4.5 rounded-xs rotate-[-1deg]", tapeClass)} />

      {/* Floating Sparkle / Study Doodle Badge */}
      <div className="relative mb-4">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-xs">
          <Icon className="w-8 h-8 opacity-90" strokeWidth={1.75} />
        </div>
        <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-secondary border border-border flex items-center justify-center text-[11px] shadow-2xs">
          ✏️
        </div>
      </div>

      <h3 className="text-xl md:text-2xl font-bold font-sans tracking-tight mb-2 text-foreground">
        {title}
      </h3>
      <p className="text-muted-foreground max-w-md mb-6 text-sm leading-relaxed">
        {description}
      </p>

      {action && <div className="mb-2">{action}</div>}

      {studyTip && (
        <div className="mt-4 pt-4 border-t border-border/50 max-w-sm">
          <p className="text-[11px] font-serif italic text-muted-foreground/80 flex items-center justify-center gap-1.5">
            <span>💡</span>
            <span>{studyTip}</span>
          </p>
        </div>
      )}
    </div>
  );
}
