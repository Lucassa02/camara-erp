export type ID = string;

export type Perfil = "ADMIN" | "ALMOXARIFE" | "OPERARIO";

export interface Endereco {
  municipio: string;
  uf: string;
}

export interface Auditavel {
  criadoEm: string;
  atualizadoEm: string;
}
