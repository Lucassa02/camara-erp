import type { Requisicao, RequisicaoResumo } from "@/domain/requisicao/types";
import { nomeProjeto } from "./projetos";
import { nomeUsuario } from "./usuarios";

const now = new Date().toISOString();

export const requisicoes: Requisicao[] = [
  {
    id: "01HXYR0000000000000000001",
    numero: "REQ-2026-0142",
    projetoId: "01HXYJ0000000000000000001",
    solicitanteId: "01HXY00000000000000000OPE1",
    atendidoPorId: "01HXY00000000000000000ALM1",
    itens: [
      {
        pecaId: "01HXYP0000000000000000001",
        pecaCodigo: "FIL-OL-320",
        pecaDescricao: "Filtro de óleo CAT 320D",
        quantidadeSolicitada: 1,
        quantidadeAtendida: 1,
        custoUnitario: 184.5,
      },
      {
        pecaId: "01HXYP0000000000000000003",
        pecaCodigo: "OL-15W40",
        pecaDescricao: "Óleo motor 15W40 mineral",
        quantidadeSolicitada: 20,
        quantidadeAtendida: 20,
        custoUnitario: 28.9,
      },
    ],
    status: "ATENDIDA",
    dataAtendimento: "2026-05-15T10:14:00Z",
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYR0000000000000000002",
    numero: "REQ-2026-0143",
    projetoId: "01HXYJ0000000000000000002",
    solicitanteId: "01HXY00000000000000000OPE3",
    itens: [
      {
        pecaId: "01HXYP0000000000000000005",
        pecaCodigo: "MAN-HID-1\"",
        pecaDescricao: "Mangueira hidráulica 1\" R2",
        quantidadeSolicitada: 6,
        quantidadeAtendida: 0,
        custoUnitario: 89.0,
      },
      {
        pecaId: "01HXYP0000000000000000004",
        pecaCodigo: "OL-HID-68",
        pecaDescricao: "Óleo hidráulico ISO 68",
        quantidadeSolicitada: 40,
        quantidadeAtendida: 0,
        custoUnitario: 24.3,
      },
    ],
    status: "PENDENTE",
    observacoes: "Urgente — máquina parada em Picuí.",
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYR0000000000000000003",
    numero: "REQ-2026-0144",
    projetoId: "01HXYJ0000000000000000001",
    solicitanteId: "01HXY00000000000000000OPE2",
    itens: [
      {
        pecaId: "01HXYP0000000000000000008",
        pecaCodigo: "DIS-LIX-115",
        pecaDescricao: "Disco de corte aço 115mm",
        quantidadeSolicitada: 10,
        quantidadeAtendida: 0,
        custoUnitario: 6.2,
      },
      {
        pecaId: "01HXYP0000000000000000009",
        pecaCodigo: "EPI-LUV-N",
        pecaDescricao: "Luva de proteção látex CA",
        quantidadeSolicitada: 2,
        quantidadeAtendida: 0,
        custoUnitario: 38.5,
      },
    ],
    status: "PENDENTE",
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYR0000000000000000004",
    numero: "REQ-2026-0140",
    projetoId: "01HXYJ0000000000000000003",
    solicitanteId: "01HXY00000000000000000OPE1",
    atendidoPorId: "01HXY00000000000000000ALM2",
    itens: [
      {
        pecaId: "01HXYP0000000000000000010",
        pecaCodigo: "GRX-3000",
        pecaDescricao: "Graxa multiuso lítio 1Kg",
        quantidadeSolicitada: 4,
        quantidadeAtendida: 4,
        custoUnitario: 32.4,
      },
    ],
    status: "ATENDIDA",
    dataAtendimento: "2026-05-14T08:30:00Z",
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYR0000000000000000005",
    numero: "REQ-2026-0141",
    projetoId: "01HXYJ0000000000000000002",
    solicitanteId: "01HXY00000000000000000OPE3",
    atendidoPorId: "01HXY00000000000000000ALM1",
    itens: [
      {
        pecaId: "01HXYP0000000000000000011",
        pecaCodigo: "COR-V-50",
        pecaDescricao: "Correia trapezoidal V-50",
        quantidadeSolicitada: 4,
        quantidadeAtendida: 2,
        custoUnitario: 78.0,
      },
    ],
    status: "PARCIAL",
    observacoes: "Estoque insuficiente. Saldo a entregar na próxima compra.",
    dataAtendimento: "2026-05-15T15:42:00Z",
    criadoEm: now,
    atualizadoEm: now,
  },
];

export function toRequisicaoResumo(r: Requisicao): RequisicaoResumo {
  const valorTotal = r.itens.reduce(
    (acc, it) => acc + it.quantidadeAtendida * it.custoUnitario,
    0,
  );
  return {
    ...r,
    projetoNome: nomeProjeto(r.projetoId),
    solicitanteNome: nomeUsuario(r.solicitanteId),
    atendidoPorNome: r.atendidoPorId ? nomeUsuario(r.atendidoPorId) : undefined,
    valorTotal,
  };
}
