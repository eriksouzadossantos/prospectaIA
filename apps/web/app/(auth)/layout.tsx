import { Logo } from "@/components/auth/logo";
import { SignalRadar } from "@/components/auth/signal-radar";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* painel de marca — oculto em telas pequenas */}
      <div className="relative hidden flex-col justify-between border-r border-border bg-card p-10 lg:flex">
        <Logo />

        <SignalRadar />

        <div className="max-w-sm">
          <p className="text-lg font-medium leading-snug text-foreground">
            A primeira abordagem certa, para a empresa certa, na hora certa.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            O ProspectAI analisa cada lead, encontra as oportunidades reais e escreve a
            primeira mensagem — você conduz o resto da conversa.
          </p>
        </div>
      </div>

      {/* painel do formulário */}
      <div className="flex flex-col items-center justify-center px-6 py-12">
        <div className="mb-8 lg:hidden">
          <Logo />
        </div>
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
