import { LogOut } from "lucide-react";
import { signOutAction } from "@/app/(auth)/actions";

export function Topbar({ userEmail }: { userEmail: string }) {
  return (
    <header className="flex h-14 items-center justify-between border-b border-border px-6">
      <div />
      <div className="flex items-center gap-4">
        <span className="font-mono text-xs text-muted-foreground">{userEmail}</span>
        <form action={signOutAction}>
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-card-raised hover:text-foreground"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sair
          </button>
        </form>
      </div>
    </header>
  );
}
