import type { Auditavel, ID } from "@/domain/shared/types";

export type StatusMaquina =
  | "DISPONIVEL"
  | "EM_OPERACAO"
  | "EM_MANUTENCAO"
  | "INATIVA";

export type TipoMaquinaPesada =
  | "RETROESCAVADEIRA"
  | "ESCAVADEIRA"
  | "PA_CARREGADEIRA"
  | "MOTONIVELADORA"
  | "ROLO_COMPACTADOR"
  | "TRATOR"
  | "CAMINHAO"
  | "OUTRO";

export interface MaquinaPesada extends Auditavel {
  id: ID;
  codigo: string;
  modelo: string;
  fabricante: string;
  ano: number;
  tipo: TipoMaquinaPesada;
  placa: string;
  chassi?: string;
  horimetroAtual: number;
  valorHora: number;
  intervaloManutencaoHoras: number;
  horasUltimaManutencao: number;
  status: StatusMaquina;
  ultimaManutencao?: string;
}

export interface MaquinaLeve extends Auditavel {
  id: ID;
  codigo: string;
  descricao: string;
  categoria: string;
  status: StatusMaquina;
  ultimaManutencao?: string;
}
