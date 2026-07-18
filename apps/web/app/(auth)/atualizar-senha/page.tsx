import type { Metadata } from "next";
import { AtualizarSenhaForm } from "./atualizar-senha-form";

export const metadata: Metadata = { title: "Nova senha — ProspectAI" };

export default function AtualizarSenhaPage() {
  return <AtualizarSenhaForm />;
}
