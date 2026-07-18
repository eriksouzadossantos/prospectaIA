"use client";

import { useActionState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/ui/field-error";
import { AuthAlert } from "@/components/ui/auth-alert";
import { atualizarSenhaSchema, type AtualizarSenhaInput } from "@/lib/validators/auth";
import { updatePasswordAction, type AuthActionState } from "../actions";

const initialState: AuthActionState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" isLoading={pending}>
      Salvar nova senha
    </Button>
  );
}

export function AtualizarSenhaForm() {
  const [state, formAction] = useActionState(updatePasswordAction, initialState);
  const {
    register,
    formState: { errors },
  } = useForm<AtualizarSenhaInput>({
    resolver: zodResolver(atualizarSenhaSchema),
    mode: "onBlur",
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">Nova senha</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Defina uma nova senha para a sua conta.
        </p>
      </div>

      {state.error && <AuthAlert variant="error" message={state.error} />}

      <form action={formAction} className="space-y-4">
        <div>
          <Label htmlFor="password">Nova senha</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            placeholder="Mínimo de 8 caracteres"
            {...register("password")}
          />
          <FieldError message={errors.password?.message} />
        </div>

        <div>
          <Label htmlFor="confirmPassword">Confirmar nova senha</Label>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Repita a nova senha"
            {...register("confirmPassword")}
          />
          <FieldError message={errors.confirmPassword?.message} />
        </div>

        <SubmitButton />
      </form>
    </div>
  );
}
