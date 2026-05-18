import type { Auditavel, ID } from "@/domain/shared/types";

export type UnidadeMedida = "UN" | "M" | "M2" | "L" | "KG" | "CX";

export interface Peca extends Auditavel {
  id: ID;
  codigo: string;
  descricao: string;
  categoria: string;
  unidade: UnidadeMedida;
  custoUnitario: number;
  estoque: number;
  estoqueMinimo: number;
  localizacao?: string;
}
