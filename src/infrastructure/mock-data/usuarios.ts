import type { Usuario } from "@/domain/usuario/types";

const now = new Date().toISOString();

export const usuarios: Usuario[] = [
  {
    id: "01HXY00000000000000000ADM1",
    nome: "Roberto Câmara",
    email: "roberto@camara.com.br",
    perfil: "ADMIN",
    ativo: true,
    telefone: "(83) 99999-0001",
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXY00000000000000000ALM1",
    nome: "Maria Almeida",
    email: "maria.almeida@camara.com.br",
    perfil: "ALMOXARIFE",
    ativo: true,
    telefone: "(83) 99999-0010",
    cpf: "123.456.789-00",
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXY00000000000000000ALM2",
    nome: "Carlos Souza",
    email: "carlos.souza@camara.com.br",
    perfil: "ALMOXARIFE",
    ativo: true,
    telefone: "(83) 99999-0011",
    cpf: "987.654.321-00",
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXY00000000000000000OPE1",
    nome: "José da Silva",
    email: "jose.silva@camara.com.br",
    perfil: "OPERARIO",
    ativo: true,
    telefone: "(83) 99999-0101",
    cpf: "234.567.890-11",
    cnh: "01234567890",
    cnhValidade: "2027-08-15",
    especialidade: "Escavadeira, Retroescavadeira",
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXY00000000000000000OPE2",
    nome: "Antônio Pereira",
    email: "antonio.pereira@camara.com.br",
    perfil: "OPERARIO",
    ativo: true,
    telefone: "(83) 99999-0102",
    cpf: "345.678.901-22",
    cnh: "09876543210",
    cnhValidade: "2026-12-20",
    especialidade: "Motoniveladora, Rolo compactador",
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXY00000000000000000OPE3",
    nome: "Francisco Lima",
    email: "francisco.lima@camara.com.br",
    perfil: "OPERARIO",
    ativo: true,
    telefone: "(83) 99999-0103",
    cpf: "456.789.012-33",
    cnh: "11223344556",
    cnhValidade: "2026-06-10",
    especialidade: "Escavadeira, Caminhão",
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXY00000000000000000OPE4",
    nome: "Paulo Mendes",
    email: "paulo.mendes@camara.com.br",
    perfil: "OPERARIO",
    ativo: false,
    telefone: "(83) 99999-0104",
    cpf: "567.890.123-44",
    cnh: "55667788990",
    cnhValidade: "2025-11-30",
    especialidade: "Retroescavadeira",
    criadoEm: now,
    atualizadoEm: now,
  },
];

export function findUsuario(id: string): Usuario | undefined {
  return usuarios.find((u) => u.id === id);
}

export function nomeUsuario(id: string): string {
  return findUsuario(id)?.nome ?? "—";
}

export function cnhVencida(u: Usuario): boolean {
  if (!u.cnhValidade) return false;
  return new Date(u.cnhValidade) < new Date();
}

export function cnhProximaVencer(u: Usuario, diasAlerta = 90): boolean {
  if (!u.cnhValidade) return false;
  const validade = new Date(u.cnhValidade);
  const limite = new Date();
  limite.setDate(limite.getDate() + diasAlerta);
  return validade <= limite && validade >= new Date();
}
