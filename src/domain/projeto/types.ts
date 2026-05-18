import type { Auditavel, Endereco, ID } from "@/domain/shared/types";

export type StatusProjeto =
  | "PLANEJADO"
  | "EM_ANDAMENTO"
  | "PAUSADO"
  | "CONCLUIDO"
  | "CANCELADO";

export interface Projeto extends Auditavel {
  id: ID;
  codigo: string;
  nome: string;
  descricao?: string;
  clienteId: ID;
  responsavelId: ID;
  endereco: Endereco;
  dataInicio: string;
  dataPrevistaFim: string;
  dataConclusao?: string;
  status: StatusProjeto;
  orcamento: number;
  custoRealizado: number;
  maquinasAlocadasIds: ID[];
  operariosAlocadosIds: ID[];
}

export interface ProjetoResumo extends Projeto {
  clienteNome: string;
  responsavelNome: string;
  percentualGasto: number;
  horasMaquinaTotais: number;
  itensConsumidos: number;
  notasFiscaisCount: number;
}
