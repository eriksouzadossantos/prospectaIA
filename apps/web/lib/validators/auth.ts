import { z } from "zod";

const emailField = z
  .string()
  .min(1, "Informe seu e-mail.")
  .email("Informe um e-mail válido.");

const passwordField = z
  .string()
  .min(8, "A senha precisa ter pelo menos 8 caracteres.");

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Informe sua senha."),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const cadastroSchema = z
  .object({
    nome: z.string().min(2, "Informe seu nome."),
    empresa: z.string().min(2, "Informe o nome da sua empresa."),
    email: emailField,
    password: passwordField,
    confirmPassword: z.string().min(1, "Confirme sua senha."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });
export type CadastroInput = z.infer<typeof cadastroSchema>;

export const recuperarSenhaSchema = z.object({
  email: emailField,
});
export type RecuperarSenhaInput = z.infer<typeof recuperarSenhaSchema>;

export const atualizarSenhaSchema = z
  .object({
    password: passwordField,
    confirmPassword: z.string().min(1, "Confirme sua nova senha."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });
export type AtualizarSenhaInput = z.infer<typeof atualizarSenhaSchema>;
