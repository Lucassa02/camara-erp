import type { Auditavel, ID, Perfil } from "@/domain/shared/types";

export interface Usuario extends Auditavel {
  id: ID;
  nome: string;
  email: string;
  perfil: Perfil;
  ativo: boolean;
  telefone?: string;
  avatarUrl?: string;
  cpf?: string;
  cnh?: string;
  cnhValidade?: string;
  especialidade?: string;
}
