import { cn } from "@/lib/utils";

interface SketchDividerProps extends React.HTMLAttributes<HTMLDivElement> {}

export function SketchDivider({ className, ...props }: SketchDividerProps) {
  return (
    <div
      className={cn("w-full h-px relative overflow-visible", className)}
      {...props}
    >
      <div className="absolute inset-0 top-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none">
        <svg
          width="100%"
          height="12"
          viewBox="0 0 100 12"
          preserveAspectRatio="none"
          className="stroke-border fill-transparent opacity-70"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ vectorEffect: "non-scaling-stroke", display: 'block' }}
        >
          <path d="M0,6 Q25,3 50,7 T100,6" />
        </svg>
      </div>
    </div>
  );
}
