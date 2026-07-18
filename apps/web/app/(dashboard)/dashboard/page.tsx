import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard — ProspectAI" };

export default function DashboardPage() {
  return (
    <div className="space-y-1">
      <h1 className="text-xl font-semibold tracking-tight text-foreground">Dashboard</h1>
      <p className="text-sm text-muted-foreground">
        Autenticação concluída (Fase 1). As métricas de leads, mensagens e conversões
        (Módulo 2) entram na Fase 9.
      </p>
    </div>
  );
}
