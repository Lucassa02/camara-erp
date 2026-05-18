import type { Servico, ServicoResumo } from "@/domain/servico/types";
import { findMaquinaPesada } from "./maquinas";
import { nomeProjeto } from "./projetos";
import { nomeUsuario } from "./usuarios";

const now = new Date().toISOString();

export const servicos: Servico[] = [
  {
    id: "01HXYS0000000000000000001",
    projetoId: "01HXYJ0000000000000000001",
    operarioId: "01HXY00000000000000000OPE1",
    maquinaId: "01HXYM0000000000000000P001",
    inicio: "2026-05-16T07:30:00Z",
    horimetroInicial: 4_575.0,
    fotoHorimetroInicialUrl: "/mock/horimetro-1.jpg",
    assinaturaClienteUrl: "/mock/assinatura-1.png",
    nomeRepresentanteCliente: "Eng. Marcos Vinicius",
    status: "EM_ANDAMENTO",
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYS0000000000000000002",
    projetoId: "01HXYJ0000000000000000001",
    operarioId: "01HXY00000000000000000OPE2",
    maquinaId: "01HXYM0000000000000000P003",
    inicio: "2026-05-16T07:45:00Z",
    horimetroInicial: 8_740.0,
    fotoHorimetroInicialUrl: "/mock/horimetro-2.jpg",
    assinaturaClienteUrl: "/mock/assinatura-2.png",
    nomeRepresentanteCliente: "Eng. Marcos Vinicius",
    status: "EM_ANDAMENTO",
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYS0000000000000000003",
    projetoId: "01HXYJ0000000000000000002",
    operarioId: "01HXY00000000000000000OPE3",
    maquinaId: "01HXYM0000000000000000P005",
    inicio: "2026-05-15T07:00:00Z",
    fim: "2026-05-15T17:00:00Z",
    horimetroInicial: 10_938.0,
    horimetroFinal: 10_948.5,
    fotoHorimetroInicialUrl: "/mock/horimetro-3.jpg",
    fotoHorimetroFinalUrl: "/mock/horimetro-4.jpg",
    assinaturaClienteUrl: "/mock/assinatura-3.png",
    nomeRepresentanteCliente: "Geól. Roberto Falcão",
    status: "FINALIZADO",
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYS0000000000000000004",
    projetoId: "01HXYJ0000000000000000003",
    operarioId: "01HXY00000000000000000OPE1",
    maquinaId: "01HXYM0000000000000000P001",
    inicio: "2026-05-12T06:30:00Z",
    fim: "2026-05-12T16:30:00Z",
    horimetroInicial: 4_550.0,
    horimetroFinal: 4_561.5,
    fotoHorimetroInicialUrl: "/mock/horimetro-5.jpg",
    fotoHorimetroFinalUrl: "/mock/horimetro-6.jpg",
    assinaturaClienteUrl: "/mock/assinatura-4.png",
    nomeRepresentanteCliente: "Sr. Joaquim Pereira",
    status: "FINALIZADO",
    criadoEm: now,
    atualizadoEm: now,
  },
];

export function findServico(id: string): Servico | undefined {
  return servicos.find((s) => s.id === id);
}

export function servicosDoOperario(operarioId: string): Servico[] {
  return servicos.filter((s) => s.operarioId === operarioId);
}

export function servicoAtivoDoOperario(operarioId: string): Servico | undefined {
  return servicos.find(
    (s) => s.operarioId === operarioId && s.status === "EM_ANDAMENTO",
  );
}

export function toServicoResumo(s: Servico): ServicoResumo {
  const maquina = findMaquinaPesada(s.maquinaId);
  const horas =
    s.horimetroFinal != null
      ? Number((s.horimetroFinal - s.horimetroInicial).toFixed(1))
      : undefined;
  return {
    ...s,
    projetoNome: nomeProjeto(s.projetoId),
    operarioNome: nomeUsuario(s.operarioId),
    maquinaCodigo: maquina?.codigo ?? "—",
    maquinaModelo: maquina?.modelo ?? "—",
    horasTrabalhadas: horas,
  };
}
