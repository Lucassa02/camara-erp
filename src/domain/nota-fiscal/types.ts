import type { Auditavel, ID } from "@/domain/shared/types";

export type TipoNotaFiscal =
  | "COMBUSTIVEL"
  | "HOSPEDAGEM"
  | "ALIMENTACAO"
  | "PEDAGIO"
  | "MANUTENCAO"
  | "OUTROS";

export interface NotaFiscal extends Auditavel {
  id: ID;
  numero: string;
  projetoId: ID;
  servicoId?: ID;
  lancadaPorId: ID;
  tipo: TipoNotaFiscal;
  fornecedor: string;
  valor: number;
  data: string;
  arquivoUrl?: string;
  observacoes?: string;
}

export interface NotaFiscalResumo extends NotaFiscal {
  projetoNome: string;
  lancadaPorNome: string;
}
