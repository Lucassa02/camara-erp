import type { NotaFiscal, NotaFiscalResumo } from "@/domain/nota-fiscal/types";
import { nomeProjeto } from "./projetos";
import { nomeUsuario } from "./usuarios";

const now = new Date().toISOString();

export const notasFiscais: NotaFiscal[] = [
  {
    id: "01HXYN0000000000000000001",
    numero: "NF 482910",
    projetoId: "01HXYJ0000000000000000002",
    lancadaPorId: "01HXY00000000000000000OPE3",
    tipo: "COMBUSTIVEL",
    fornecedor: "Posto Picuí Diesel",
    valor: 1_280.5,
    data: "2026-05-14",
    arquivoUrl: "/mock/nf-1.pdf",
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYN0000000000000000002",
    numero: "NF 12305",
    projetoId: "01HXYJ0000000000000000002",
    lancadaPorId: "01HXY00000000000000000OPE3",
    tipo: "HOSPEDAGEM",
    fornecedor: "Pousada Mineira",
    valor: 480.0,
    data: "2026-05-13",
    arquivoUrl: "/mock/nf-2.pdf",
    observacoes: "2 diárias — equipe deslocada.",
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYN0000000000000000003",
    numero: "NF 99281",
    projetoId: "01HXYJ0000000000000000001",
    lancadaPorId: "01HXY00000000000000000OPE1",
    tipo: "COMBUSTIVEL",
    fornecedor: "Auto Posto Sapé",
    valor: 645.8,
    data: "2026-05-12",
    arquivoUrl: "/mock/nf-3.pdf",
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYN0000000000000000004",
    numero: "NF 8821",
    projetoId: "01HXYJ0000000000000000003",
    lancadaPorId: "01HXY00000000000000000OPE1",
    tipo: "ALIMENTACAO",
    fornecedor: "Restaurante Sabor da Roça",
    valor: 215.0,
    data: "2026-05-12",
    arquivoUrl: "/mock/nf-4.pdf",
    observacoes: "Almoço equipe Areia.",
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYN0000000000000000005",
    numero: "NF 14728",
    projetoId: "01HXYJ0000000000000000002",
    lancadaPorId: "01HXY00000000000000000OPE3",
    tipo: "PEDAGIO",
    fornecedor: "Concessionária BR-230",
    valor: 78.4,
    data: "2026-05-11",
    arquivoUrl: "/mock/nf-5.pdf",
    criadoEm: now,
    atualizadoEm: now,
  },
];

export function toNotaFiscalResumo(n: NotaFiscal): NotaFiscalResumo {
  return {
    ...n,
    projetoNome: nomeProjeto(n.projetoId),
    lancadaPorNome: nomeUsuario(n.lancadaPorId),
  };
}
