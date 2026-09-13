import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Sparkles } from "lucide-react";

interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ElementType;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({
  icon: Icon = Sparkles,
  title,
  description,
  action,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 md:p-12 text-center border-2 border-dashed border-border rounded-xl bg-secondary/20",
        className
      )}
      {...props}
    >
      <div className="w-16 h-16 mb-4 rounded-full bg-accent flex items-center justify-center text-accent-foreground">
        <Icon className="w-8 h-8 opacity-80" strokeWidth={1.5} />
      </div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground max-w-sm mb-6 text-sm">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
}
