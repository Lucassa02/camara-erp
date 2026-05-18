import type { ID } from "@/domain/shared/types";

export type TipoAtividade =
  | "SERVICO_INICIADO"
  | "SERVICO_FINALIZADO"
  | "CHECKLIST_REALIZADO"
  | "REQUISICAO_ATENDIDA"
  | "REQUISICAO_ABERTA"
  | "NF_LANCADA"
  | "PROJETO_CRIADO"
  | "MANUTENCAO_AGENDADA";

export interface Atividade {
  id: ID;
  tipo: TipoAtividade;
  titulo: string;
  descricao?: string;
  ator?: string;
  projetoId?: ID;
  projetoNome?: string;
  valor?: number;
  ocorridoEm: string;
}
