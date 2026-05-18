import type { Auditavel, ID } from "@/domain/shared/types";

export type StatusServico = "EM_ANDAMENTO" | "FINALIZADO" | "CANCELADO";

export interface Servico extends Auditavel {
  id: ID;
  projetoId: ID;
  operarioId: ID;
  maquinaId: ID;
  inicio: string;
  fim?: string;
  horimetroInicial: number;
  horimetroFinal?: number;
  fotoHorimetroInicialUrl?: string;
  fotoHorimetroFinalUrl?: string;
  assinaturaClienteUrl?: string;
  nomeRepresentanteCliente?: string;
  observacoes?: string;
  status: StatusServico;
}

export interface ServicoResumo extends Servico {
  projetoNome: string;
  operarioNome: string;
  maquinaCodigo: string;
  maquinaModelo: string;
  horasTrabalhadas?: number;
}
