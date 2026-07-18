import { Radar } from "lucide-react";

export function Logo({ className }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className ?? ""}`}>
      <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <Radar className="h-4 w-4" />
      </div>
      <span className="font-mono text-sm font-medium tracking-tight text-foreground">
        ProspectAI
      </span>
    </div>
  );
}
