import type { Auditavel, ID } from "@/domain/shared/types";

export type StatusRequisicao =
  | "PENDENTE"
  | "ATENDIDA"
  | "PARCIAL"
  | "NEGADA";

export interface ItemRequisicao {
  pecaId: ID;
  pecaCodigo: string;
  pecaDescricao: string;
  quantidadeSolicitada: number;
  quantidadeAtendida: number;
  custoUnitario: number;
}

export interface Requisicao extends Auditavel {
  id: ID;
  numero: string;
  projetoId: ID;
  solicitanteId: ID;
  atendidoPorId?: ID;
  itens: ItemRequisicao[];
  status: StatusRequisicao;
  observacoes?: string;
  dataAtendimento?: string;
}

export interface RequisicaoResumo extends Requisicao {
  projetoNome: string;
  solicitanteNome: string;
  atendidoPorNome?: string;
  valorTotal: number;
}
