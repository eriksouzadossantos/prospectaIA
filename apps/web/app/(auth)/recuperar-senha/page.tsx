import type { Metadata } from "next";
import { RecuperarSenhaForm } from "./recuperar-senha-form";

export const metadata: Metadata = { title: "Recuperar senha — ProspectAI" };

export default function RecuperarSenhaPage() {
  return <RecuperarSenhaForm />;
}
