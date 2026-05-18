import type { Auditavel, ID } from "@/domain/shared/types";

export type StatusItemChecklist = "OK" | "FALHA" | "NAO_APLICA";

export type ResultadoChecklist =
  | "APROVADO"
  | "REPROVADO"
  | "COM_RESSALVAS";

export interface ItemChecklist {
  id: string;
  titulo: string;
  descricao: string;
  status: StatusItemChecklist;
  observacao?: string;
}

export interface Checklist extends Auditavel {
  id: ID;
  projetoId: ID;
  maquinaId: ID;
  operarioId: ID;
  servicoId?: ID;
  horimetro: number;
  local?: string;
  itens: ItemChecklist[];
  observacoes?: string;
  resultado: ResultadoChecklist;
  realizadoEm: string;
}

export interface ChecklistResumo extends Checklist {
  projetoNome: string;
  maquinaCodigo: string;
  maquinaModelo: string;
  operarioNome: string;
  falhas: number;
  totalItens: number;
}

export const TEMPLATE_CHECKLIST: Omit<ItemChecklist, "status" | "observacao">[] = [
  { id: "oleo", titulo: "Nível de óleo do motor", descricao: "Verificar vareta com motor frio" },
  { id: "agua", titulo: "Nível de água do radiador", descricao: "Reservatório de expansão" },
  { id: "comb", titulo: "Combustível suficiente", descricao: "Tanque com nível adequado para a jornada" },
  { id: "hidr", titulo: "Sistema hidráulico", descricao: "Sem vazamentos visíveis, nível do reservatório OK" },
  { id: "pneu", titulo: "Pneus / esteiras", descricao: "Calibragem e desgaste dentro do limite" },
  { id: "frei", titulo: "Sistema de freios", descricao: "Teste antes de mover o equipamento" },
  { id: "luz",  titulo: "Faróis e sinalização", descricao: "Faróis, giroflex e alarme de ré funcionando" },
  { id: "cint", titulo: "Cinto de segurança", descricao: "Estado de conservação e travamento" },
  { id: "epi",  titulo: "EPIs do operador", descricao: "Capacete, botina, óculos, luvas e protetor auricular" },
  { id: "vis",  titulo: "Inspeção visual geral", descricao: "Danos, parafusos soltos, fluidos no chão" },
];
