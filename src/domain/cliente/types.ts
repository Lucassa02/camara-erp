import type { Auditavel, Endereco, ID } from "@/domain/shared/types";

export interface Cliente extends Auditavel {
  id: ID;
  nome: string;
  documento: string;
  tipoDocumento: "CPF" | "CNPJ";
  contato: string;
  telefone: string;
  email?: string;
  endereco: Endereco;
}
