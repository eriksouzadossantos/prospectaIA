const SIGNALS = [
  { top: "28%", left: "68%", delay: "0s", label: "Padaria Vila Nova" },
  { top: "62%", left: "24%", delay: "1.3s", label: "Studio Fit 82" },
  { top: "18%", left: "22%", delay: "2.4s", label: "Clínica Odonto+" },
];

export function SignalRadar() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
      {/* anéis concêntricos estáticos, referência do radar */}
      <div className="absolute h-[520px] w-[520px] rounded-full border border-border/60" />
      <div className="absolute h-[360px] w-[360px] rounded-full border border-border/60" />
      <div className="absolute h-[200px] w-[200px] rounded-full border border-border/60" />

      {/* pulsos animados emanando do centro */}
      <div className="absolute h-[200px] w-[200px] rounded-full border border-primary/50 animate-radar-ping" />
      <div
        className="absolute h-[200px] w-[200px] rounded-full border border-primary/50 animate-radar-ping"
        style={{ animationDelay: "1.1s" }}
      />
      <div
        className="absolute h-[200px] w-[200px] rounded-full border border-primary/50 animate-radar-ping"
        style={{ animationDelay: "2.2s" }}
      />

      {/* ponto central: o usuário/agência */}
      <div className="absolute h-2.5 w-2.5 rounded-full bg-primary shadow-[0_0_16px_2px] shadow-primary/60" />

      {/* sinais detectados: empresas prospectadas */}
      {SIGNALS.map((signal) => (
        <div
          key={signal.label}
          className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 animate-signal-fade"
          style={{ top: signal.top, left: signal.left, animationDelay: signal.delay }}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-success shadow-[0_0_8px_1px] shadow-success/60" />
          <span className="whitespace-nowrap rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            {signal.label}
          </span>
        </div>
      ))}
    </div>
  );
}
