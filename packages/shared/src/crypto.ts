import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const SALT = "prospectai-static-salt-v1"; // fixo por design: a chave real vem de ENCRYPTION_SECRET

function getKey(): Buffer {
  const secret = process.env.ENCRYPTION_SECRET;
  if (!secret) {
    throw new Error(
      "ENCRYPTION_SECRET não configurada. Defina uma string forte no .env antes de armazenar credenciais."
    );
  }
  return scryptSync(secret, SALT, 32);
}

/**
 * Criptografa um texto em claro (ex: chave de API) para armazenamento no banco.
 * Retorna uma string no formato "iv:authTag:ciphertext", todos em hex.
 */
export function encrypt(plainText: string): string {
  const key = getKey();
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([cipher.update(plainText, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
}

/**
 * Descriptografa um valor gerado por encrypt().
 * Lança erro se o formato for inválido ou a autenticação falhar (dado adulterado).
 */
export function decrypt(cipherText: string): string {
  const key = getKey();
  const parts = cipherText.split(":");
  if (parts.length !== 3) {
    throw new Error("Formato de texto cifrado inválido.");
  }

  const [ivHex, authTagHex, encryptedHex] = parts;
  const decipher = createDecipheriv(ALGORITHM, key, Buffer.from(ivHex, "hex"));
  decipher.setAuthTag(Buffer.from(authTagHex, "hex"));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedHex, "hex")),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}
