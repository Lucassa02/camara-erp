import type { Projeto, ProjetoResumo } from "@/domain/projeto/types";
import { nomeCliente } from "./clientes";
import { nomeUsuario } from "./usuarios";

const now = new Date().toISOString();

export const projetos: Projeto[] = [
  {
    id: "01HXYJ0000000000000000001",
    codigo: "PRJ-2026-001",
    nome: "Terraplanagem Lote 14 — Sapé",
    descricao:
      "Preparação de terreno para loteamento residencial. Inclui movimentação de terra, drenagem e compactação.",
    clienteId: "01HXYC0000000000000000001",
    responsavelId: "01HXY00000000000000000ADM1",
    endereco: { municipio: "Sapé", uf: "PB" },
    dataInicio: "2026-04-10",
    dataPrevistaFim: "2026-06-20",
    status: "EM_ANDAMENTO",
    orcamento: 285_000,
    custoRealizado: 142_350,
    maquinasAlocadasIds: [
      "01HXYM0000000000000000P001",
      "01HXYM0000000000000000P003",
      "01HXYM0000000000000000P006",
    ],
    operariosAlocadosIds: [
      "01HXY00000000000000000OPE1",
      "01HXY00000000000000000OPE2",
    ],
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYJ0000000000000000002",
    codigo: "PRJ-2026-002",
    nome: "Acesso rodoviário Mineradora — Picuí",
    descricao:
      "Construção e nivelamento de via de acesso à frente de extração. 8km de extensão.",
    clienteId: "01HXYC0000000000000000005",
    responsavelId: "01HXY00000000000000000ADM1",
    endereco: { municipio: "Picuí", uf: "PB" },
    dataInicio: "2026-03-01",
    dataPrevistaFim: "2026-07-15",
    status: "EM_ANDAMENTO",
    orcamento: 540_000,
    custoRealizado: 412_780,
    maquinasAlocadasIds: [
      "01HXYM0000000000000000P002",
      "01HXYM0000000000000000P005",
    ],
    operariosAlocadosIds: ["01HXY00000000000000000OPE3"],
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYJ0000000000000000003",
    codigo: "PRJ-2026-003",
    nome: "Limpeza de açude — Fazenda Boa Esperança",
    descricao:
      "Desassoreamento e ampliação da capacidade do açude. Inclui retirada de material e regularização de talude.",
    clienteId: "01HXYC0000000000000000003",
    responsavelId: "01HXY00000000000000000ADM1",
    endereco: { municipio: "Areia", uf: "PB" },
    dataInicio: "2026-05-05",
    dataPrevistaFim: "2026-05-25",
    status: "EM_ANDAMENTO",
    orcamento: 78_000,
    custoRealizado: 58_900,
    maquinasAlocadasIds: ["01HXYM0000000000000000P001"],
    operariosAlocadosIds: ["01HXY00000000000000000OPE1"],
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYJ0000000000000000004",
    codigo: "PRJ-2026-004",
    nome: "Drenagem urbana Centro — Bananeiras",
    descricao:
      "Execução de galerias pluviais. Convênio Cooperativa Agrícola/Prefeitura.",
    clienteId: "01HXYC0000000000000000004",
    responsavelId: "01HXY00000000000000000ADM1",
    endereco: { municipio: "Bananeiras", uf: "PB" },
    dataInicio: "2026-06-01",
    dataPrevistaFim: "2026-09-30",
    status: "PLANEJADO",
    orcamento: 380_000,
    custoRealizado: 0,
    maquinasAlocadasIds: [],
    operariosAlocadosIds: [],
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYJ0000000000000000005",
    codigo: "PRJ-2026-005",
    nome: "Pavimentação Rua das Acácias — Litoral Norte",
    descricao: "Sub-base, base e capa asfáltica em 1.2km de via residencial.",
    clienteId: "01HXYC0000000000000000002",
    responsavelId: "01HXY00000000000000000ADM1",
    endereco: { municipio: "João Pessoa", uf: "PB" },
    dataInicio: "2026-02-15",
    dataPrevistaFim: "2026-04-30",
    dataConclusao: "2026-05-02",
    status: "CONCLUIDO",
    orcamento: 195_000,
    custoRealizado: 188_420,
    maquinasAlocadasIds: [
      "01HXYM0000000000000000P003",
      "01HXYM0000000000000000P004",
    ],
    operariosAlocadosIds: ["01HXY00000000000000000OPE2"],
    criadoEm: now,
    atualizadoEm: now,
  },
];

export function findProjeto(id: string): Projeto | undefined {
  return projetos.find((p) => p.id === id);
}

export function toProjetoResumo(p: Projeto): ProjetoResumo {
  const percentualGasto = p.orcamento > 0 ? (p.custoRealizado / p.orcamento) * 100 : 0;
  return {
    ...p,
    clienteNome: nomeCliente(p.clienteId),
    responsavelNome: nomeUsuario(p.responsavelId),
    percentualGasto,
    horasMaquinaTotais: estimarHoras(p.id),
    itensConsumidos: estimarItens(p.id),
    notasFiscaisCount: estimarNotas(p.id),
  };
}

export function nomeProjeto(id: string): string {
  return findProjeto(id)?.nome ?? "—";
}

function estimarHoras(id: string): number {
  const map: Record<string, number> = {
    "01HXYJ0000000000000000001": 248,
    "01HXYJ0000000000000000002": 612,
    "01HXYJ0000000000000000003": 95,
    "01HXYJ0000000000000000004": 0,
    "01HXYJ0000000000000000005": 318,
  };
  return map[id] ?? 0;
}

function estimarItens(id: string): number {
  const map: Record<string, number> = {
    "01HXYJ0000000000000000001": 34,
    "01HXYJ0000000000000000002": 82,
    "01HXYJ0000000000000000003": 12,
    "01HXYJ0000000000000000004": 0,
    "01HXYJ0000000000000000005": 47,
  };
  return map[id] ?? 0;
}

function estimarNotas(id: string): number {
  const map: Record<string, number> = {
    "01HXYJ0000000000000000001": 8,
    "01HXYJ0000000000000000002": 22,
    "01HXYJ0000000000000000003": 3,
    "01HXYJ0000000000000000004": 0,
    "01HXYJ0000000000000000005": 14,
  };
  return map[id] ?? 0;
}
