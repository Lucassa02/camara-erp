import type {
  Checklist,
  ChecklistResumo,
} from "@/domain/checklist/types";
import { findMaquinaPesada } from "./maquinas";
import { nomeProjeto } from "./projetos";
import { nomeUsuario } from "./usuarios";

const now = new Date().toISOString();

export const checklists: Checklist[] = [
  {
    id: "01HXYK0000000000000000001",
    projetoId: "01HXYJ0000000000000000001",
    maquinaId: "01HXYM0000000000000000P001",
    operarioId: "01HXY00000000000000000OPE1",
    servicoId: "01HXYS0000000000000000001",
    horimetro: 4_575.0,
    local: "Lote 14, Sapé/PB",
    resultado: "APROVADO",
    realizadoEm: "2026-05-16T07:25:00Z",
    itens: [
      { id: "oleo", titulo: "Nível de óleo do motor", descricao: "", status: "OK" },
      { id: "agua", titulo: "Nível de água do radiador", descricao: "", status: "OK" },
      { id: "comb", titulo: "Combustível suficiente", descricao: "", status: "OK" },
      { id: "hidr", titulo: "Sistema hidráulico", descricao: "", status: "OK" },
      { id: "pneu", titulo: "Pneus / esteiras", descricao: "", status: "OK" },
      { id: "frei", titulo: "Sistema de freios", descricao: "", status: "OK" },
      { id: "luz",  titulo: "Faróis e sinalização", descricao: "", status: "OK" },
      { id: "cint", titulo: "Cinto de segurança", descricao: "", status: "OK" },
      { id: "epi",  titulo: "EPIs do operador", descricao: "", status: "OK" },
      { id: "vis",  titulo: "Inspeção visual geral", descricao: "", status: "OK" },
    ],
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYK0000000000000000002",
    projetoId: "01HXYJ0000000000000000002",
    maquinaId: "01HXYM0000000000000000P005",
    operarioId: "01HXY00000000000000000OPE3",
    servicoId: "01HXYS0000000000000000003",
    horimetro: 10_938.0,
    local: "Mineradora São José, Picuí/PB",
    resultado: "COM_RESSALVAS",
    realizadoEm: "2026-05-15T06:55:00Z",
    observacoes: "Pequeno vazamento de óleo hidráulico na conexão do braço. Operação autorizada com monitoramento.",
    itens: [
      { id: "oleo", titulo: "Nível de óleo do motor", descricao: "", status: "OK" },
      { id: "agua", titulo: "Nível de água do radiador", descricao: "", status: "OK" },
      { id: "comb", titulo: "Combustível suficiente", descricao: "", status: "OK" },
      { id: "hidr", titulo: "Sistema hidráulico", descricao: "", status: "FALHA", observacao: "Vazamento leve na conexão do braço" },
      { id: "pneu", titulo: "Pneus / esteiras", descricao: "", status: "OK" },
      { id: "frei", titulo: "Sistema de freios", descricao: "", status: "OK" },
      { id: "luz",  titulo: "Faróis e sinalização", descricao: "", status: "OK" },
      { id: "cint", titulo: "Cinto de segurança", descricao: "", status: "OK" },
      { id: "epi",  titulo: "EPIs do operador", descricao: "", status: "OK" },
      { id: "vis",  titulo: "Inspeção visual geral", descricao: "", status: "OK" },
    ],
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYK0000000000000000003",
    projetoId: "01HXYJ0000000000000000003",
    maquinaId: "01HXYM0000000000000000P001",
    operarioId: "01HXY00000000000000000OPE1",
    servicoId: "01HXYS0000000000000000004",
    horimetro: 4_550.0,
    local: "Fazenda Boa Esperança, Areia/PB",
    resultado: "APROVADO",
    realizadoEm: "2026-05-12T06:25:00Z",
    itens: [
      { id: "oleo", titulo: "Nível de óleo do motor", descricao: "", status: "OK" },
      { id: "agua", titulo: "Nível de água do radiador", descricao: "", status: "OK" },
      { id: "comb", titulo: "Combustível suficiente", descricao: "", status: "OK" },
      { id: "hidr", titulo: "Sistema hidráulico", descricao: "", status: "OK" },
      { id: "pneu", titulo: "Pneus / esteiras", descricao: "", status: "OK" },
      { id: "frei", titulo: "Sistema de freios", descricao: "", status: "OK" },
      { id: "luz",  titulo: "Faróis e sinalização", descricao: "", status: "OK" },
      { id: "cint", titulo: "Cinto de segurança", descricao: "", status: "OK" },
      { id: "epi",  titulo: "EPIs do operador", descricao: "", status: "OK" },
      { id: "vis",  titulo: "Inspeção visual geral", descricao: "", status: "OK" },
    ],
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYK0000000000000000004",
    projetoId: "01HXYJ0000000000000000001",
    maquinaId: "01HXYM0000000000000000P003",
    operarioId: "01HXY00000000000000000OPE2",
    servicoId: "01HXYS0000000000000000002",
    horimetro: 8_740.0,
    local: "Lote 14, Sapé/PB",
    resultado: "APROVADO",
    realizadoEm: "2026-05-16T07:40:00Z",
    itens: [
      { id: "oleo", titulo: "Nível de óleo do motor", descricao: "", status: "OK" },
      { id: "agua", titulo: "Nível de água do radiador", descricao: "", status: "OK" },
      { id: "comb", titulo: "Combustível suficiente", descricao: "", status: "OK" },
      { id: "hidr", titulo: "Sistema hidráulico", descricao: "", status: "OK" },
      { id: "pneu", titulo: "Pneus / esteiras", descricao: "", status: "OK" },
      { id: "frei", titulo: "Sistema de freios", descricao: "", status: "OK" },
      { id: "luz",  titulo: "Faróis e sinalização", descricao: "", status: "OK" },
      { id: "cint", titulo: "Cinto de segurança", descricao: "", status: "OK" },
      { id: "epi",  titulo: "EPIs do operador", descricao: "", status: "OK" },
      { id: "vis",  titulo: "Inspeção visual geral", descricao: "", status: "OK" },
    ],
    criadoEm: now,
    atualizadoEm: now,
  },
];

export function toChecklistResumo(c: Checklist): ChecklistResumo {
  const maquina = findMaquinaPesada(c.maquinaId);
  const falhas = c.itens.filter((i) => i.status === "FALHA").length;
  return {
    ...c,
    projetoNome: nomeProjeto(c.projetoId),
    maquinaCodigo: maquina?.codigo ?? "—",
    maquinaModelo: maquina?.modelo ?? "—",
    operarioNome: nomeUsuario(c.operarioId),
    falhas,
    totalItens: c.itens.length,
  };
}
