import type { Atividade, TipoAtividade } from "@/domain/atividade/types";
import type { Usuario } from "@/domain/usuario/types";
import { atividades } from "@/infrastructure/mock-data/atividades";
import {
  horasParaProximaManutencao,
  maquinasPesadas,
} from "@/infrastructure/mock-data/maquinas";
import { requisicoes } from "@/infrastructure/mock-data/requisicoes";
import { cnhProximaVencer, cnhVencida } from "@/infrastructure/mock-data/usuarios";

export interface Notificacao {
  id: string;
  titulo: string;
  descricao?: string;
  ocorridoEm: string;
  href?: string;
  prioridade: "alta" | "media" | "baixa";
  lida?: boolean;
  tipo: TipoAtividade | "CNH" | "MANUTENCAO_ALERTA" | "REQUISICAO_PENDENTE";
}

function atividadeParaNotificacao(a: Atividade): Notificacao {
  return {
    id: a.id,
    titulo: a.titulo,
    descricao: a.descricao,
    ocorridoEm: a.ocorridoEm,
    href: a.projetoId ? `/admin/projetos/${a.projetoId}` : undefined,
    prioridade: a.tipo === "REQUISICAO_ABERTA" ? "media" : "baixa",
    tipo: a.tipo,
  };
}

export function notificacoesPorPerfil(u: Usuario): Notificacao[] {
  const lista: Notificacao[] = [];

  if (u.perfil === "ADMIN") {
    const reqsPendentes = requisicoes.filter((r) => r.status === "PENDENTE");
    if (reqsPendentes.length > 0) {
      lista.push({
        id: "alert-requisicoes-pendentes",
        titulo: `${reqsPendentes.length} requisição(ões) pendente(s)`,
        descricao: "Material parado pode atrasar projetos em andamento.",
        ocorridoEm: new Date().toISOString(),
        href: "/almoxarifado/requisicoes",
        prioridade: "alta",
        tipo: "REQUISICAO_PENDENTE",
      });
    }

    const manutencaoAtrasada = maquinasPesadas.filter(
      (m) => horasParaProximaManutencao(m) === 0,
    );
    if (manutencaoAtrasada.length > 0) {
      lista.push({
        id: "alert-manutencao",
        titulo: `${manutencaoAtrasada.length} máquina(s) com manutenção atrasada`,
        descricao: manutencaoAtrasada
          .map((m) => `${m.codigo} (${m.modelo})`)
          .join(", "),
        ocorridoEm: new Date().toISOString(),
        href: "/admin/maquinas",
        prioridade: "alta",
        tipo: "MANUTENCAO_ALERTA",
      });
    }

    lista.push(...atividades.map(atividadeParaNotificacao));
  }

  if (u.perfil === "ALMOXARIFE") {
    const reqsPendentes = requisicoes.filter((r) => r.status === "PENDENTE");
    reqsPendentes.forEach((r) => {
      lista.push({
        id: `req-${r.id}`,
        titulo: `Nova requisição ${r.numero}`,
        descricao: `${r.itens.length} item(ns) · aguardando seu atendimento`,
        ocorridoEm: r.criadoEm,
        href: "/almoxarifado/requisicoes",
        prioridade: "alta",
        tipo: "REQUISICAO_ABERTA",
      });
    });

    lista.push(
      ...atividades
        .filter(
          (a) =>
            a.tipo === "REQUISICAO_ABERTA" ||
            a.tipo === "REQUISICAO_ATENDIDA",
        )
        .map(atividadeParaNotificacao),
    );
  }

  if (u.perfil === "OPERARIO") {
    if (cnhVencida(u)) {
      lista.push({
        id: "cnh-vencida",
        titulo: "Sua CNH está vencida",
        descricao: "Renove para continuar operando máquinas pesadas.",
        ocorridoEm: new Date().toISOString(),
        href: "/conta",
        prioridade: "alta",
        tipo: "CNH",
      });
    } else if (cnhProximaVencer(u)) {
      lista.push({
        id: "cnh-vencendo",
        titulo: "Sua CNH vencerá em breve",
        descricao: u.cnhValidade
          ? `Validade ${new Date(u.cnhValidade).toLocaleDateString("pt-BR")}.`
          : undefined,
        ocorridoEm: new Date().toISOString(),
        href: "/conta",
        prioridade: "media",
        tipo: "CNH",
      });
    }

    lista.push(
      ...atividades
        .filter(
          (a) =>
            (a.tipo === "REQUISICAO_ATENDIDA" ||
              a.tipo === "CHECKLIST_REALIZADO" ||
              a.tipo === "MANUTENCAO_AGENDADA") &&
            (a.ator === u.nome || a.tipo === "MANUTENCAO_AGENDADA"),
        )
        .map(atividadeParaNotificacao),
    );
  }

  return lista
    .sort((a, b) => {
      const ordem = { alta: 0, media: 1, baixa: 2 };
      if (ordem[a.prioridade] !== ordem[b.prioridade]) {
        return ordem[a.prioridade] - ordem[b.prioridade];
      }
      return b.ocorridoEm.localeCompare(a.ocorridoEm);
    })
    .slice(0, 8);
}

export function contarNaoLidas(notificacoes: Notificacao[]): number {
  return notificacoes.filter(
    (n) => !n.lida && n.prioridade !== "baixa",
  ).length;
}
