"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useActionState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/ui/field-error";
import { AuthAlert } from "@/components/ui/auth-alert";
import { recuperarSenhaSchema, type RecuperarSenhaInput } from "@/lib/validators/auth";
import { requestPasswordResetAction, type AuthActionState } from "../actions";

const initialState: AuthActionState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" isLoading={pending}>
      Enviar link de recuperação
    </Button>
  );
}

export function RecuperarSenhaForm() {
  const [state, formAction] = useActionState(requestPasswordResetAction, initialState);
  const {
    register,
    formState: { errors },
  } = useForm<RecuperarSenhaInput>({
    resolver: zodResolver(recuperarSenhaSchema),
    mode: "onBlur",
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Recuperar senha
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Informe seu e-mail e enviaremos um link para redefinir sua senha.
        </p>
      </div>

      {state.error && <AuthAlert variant="error" message={state.error} />}
      {state.success && <AuthAlert variant="success" message={state.success} />}

      {!state.success && (
        <form action={formAction} className="space-y-4">
          <div>
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="voce@empresa.com"
              {...register("email")}
            />
            <FieldError message={errors.email?.message} />
          </div>

          <SubmitButton />
        </form>
      )}

      <Link
        href="/login"
        className="flex items-center justify-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Voltar para o login
      </Link>
    </div>
  );
}
