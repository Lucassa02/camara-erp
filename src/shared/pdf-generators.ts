import type { NotaFiscal, TipoNotaFiscal } from "@/domain/nota-fiscal/types";
import type { Projeto } from "@/domain/projeto/types";
import type { Requisicao } from "@/domain/requisicao/types";
import type { Servico } from "@/domain/servico/types";
import { findCliente } from "@/infrastructure/mock-data/clientes";
import {
  findMaquinaPesada,
  horasParaProximaManutencao,
  maquinasPesadas,
  percentualDoIntervalo,
  ROTULOS_TIPO_MAQUINA,
} from "@/infrastructure/mock-data/maquinas";
import { notasFiscais } from "@/infrastructure/mock-data/notas-fiscais";
import { pecas } from "@/infrastructure/mock-data/pecas";
import {
  projetos,
  toProjetoResumo,
} from "@/infrastructure/mock-data/projetos";
import {
  requisicoes,
  toRequisicaoResumo,
} from "@/infrastructure/mock-data/requisicoes";
import {
  servicos,
  toServicoResumo,
} from "@/infrastructure/mock-data/servicos";
import { findUsuario, nomeUsuario } from "@/infrastructure/mock-data/usuarios";
import {
  barChart,
  barChartHorizontal,
  blocoCampos,
  destaqueValor,
  kpiCards,
  novoPdf,
  paragrafo,
  salvar,
  tabela,
  tituloSecao,
} from "./pdf";
import {
  formatData,
  formatDataHora,
  formatHora,
  formatMoeda,
  formatNumero,
} from "./format";

const COR_AZUL: [number, number, number] = [37, 99, 235];
const COR_VERDE: [number, number, number] = [16, 185, 129];
const COR_AMBAR: [number, number, number] = [245, 158, 11];
const COR_CIANO: [number, number, number] = [6, 182, 212];

const ROTULOS_TIPO_NF: Record<TipoNotaFiscal, string> = {
  COMBUSTIVEL: "Combustível",
  HOSPEDAGEM: "Hospedagem",
  ALIMENTACAO: "Alimentação",
  PEDAGIO: "Pedágio",
  MANUTENCAO: "Manutenção",
  OUTROS: "Outros",
};

/* ───────────────────── NOTA FISCAL ───────────────────── */

export function gerarPdfNotaFiscal(nf: NotaFiscal) {
  const projeto = projetos.find((p) => p.id === nf.projetoId);
  const cliente = projeto ? findCliente(projeto.clienteId) : undefined;
  const responsavel = findUsuario(nf.lancadaPorId);

  const pdf = novoPdf({
    titulo: `Documento de despesa — ${nf.numero}`,
    subtitulo: `Comprovante interno de lançamento vinculado ao projeto ${projeto?.codigo ?? "—"}.`,
  });

  destaqueValor(pdf, "Valor total da nota", formatMoeda(nf.valor), "azul");

  tituloSecao(pdf, "Dados da nota");
  blocoCampos(
    pdf,
    [
      { rotulo: "Número", valor: nf.numero },
      { rotulo: "Tipo", valor: ROTULOS_TIPO_NF[nf.tipo] },
      { rotulo: "Fornecedor", valor: nf.fornecedor },
      { rotulo: "Data da despesa", valor: formatData(nf.data) },
      { rotulo: "Lançada por", valor: responsavel?.nome ?? "—" },
      { rotulo: "Lançada em", valor: formatDataHora(nf.criadoEm) },
    ],
    2,
  );

  tituloSecao(pdf, "Vinculação ao projeto");
  blocoCampos(
    pdf,
    [
      { rotulo: "Projeto", valor: projeto?.nome ?? "—" },
      { rotulo: "Código", valor: projeto?.codigo ?? "—" },
      { rotulo: "Cliente", valor: cliente?.nome ?? "—" },
      {
        rotulo: "Local",
        valor: projeto
          ? `${projeto.endereco.municipio}/${projeto.endereco.uf}`
          : "—",
      },
    ],
    2,
  );

  if (nf.observacoes) {
    tituloSecao(pdf, "Observações");
    paragrafo(pdf, nf.observacoes);
  }

  tituloSecao(pdf, "Conferência");
  paragrafo(
    pdf,
    "Este documento é um comprovante interno do lançamento da nota fiscal no sistema Câmara ERP. " +
      "O arquivo original (foto ou PDF) deve ser mantido em anexo ao registro digital no sistema. " +
      "Para conferência contábil, considerar o número da nota e o CNPJ do fornecedor.",
  );

  pdf.cursorY += 20;
  const { doc } = pdf;
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.3);
  doc.line(40, pdf.cursorY, 100, pdf.cursorY);
  doc.line(120, pdf.cursorY, 180, pdf.cursorY);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text("Responsável pelo lançamento", 70, pdf.cursorY + 4, {
    align: "center",
  });
  doc.text("Aprovação financeira", 150, pdf.cursorY + 4, { align: "center" });

  salvar(pdf, `NF-${nf.numero.replace(/[^\w-]/g, "_")}`);
}

/* ───────────────────── REQUISIÇÃO ───────────────────── */

export function gerarPdfRequisicao(r: Requisicao) {
  const resumo = toRequisicaoResumo(r);
  const projeto = projetos.find((p) => p.id === r.projetoId);
  const cliente = projeto ? findCliente(projeto.clienteId) : undefined;
  const total = r.itens.reduce(
    (acc, i) => acc + i.quantidadeAtendida * i.custoUnitario,
    0,
  );
  const totalSolicitado = r.itens.reduce(
    (acc, i) => acc + i.quantidadeSolicitada * i.custoUnitario,
    0,
  );

  const pdf = novoPdf({
    titulo: `Requisição de almoxarifado ${r.numero}`,
    subtitulo: `Status: ${r.status} · Projeto ${projeto?.codigo ?? "—"}`,
  });

  blocoCampos(
    pdf,
    [
      { rotulo: "Projeto", valor: projeto?.nome ?? "—" },
      { rotulo: "Cliente", valor: cliente?.nome ?? "—" },
      { rotulo: "Solicitante", valor: resumo.solicitanteNome },
      { rotulo: "Atendido por", valor: resumo.atendidoPorNome ?? "—" },
      { rotulo: "Aberta em", valor: formatDataHora(r.criadoEm) },
      {
        rotulo: "Atendida em",
        valor: r.dataAtendimento ? formatDataHora(r.dataAtendimento) : "—",
      },
    ],
    2,
  );

  tituloSecao(pdf, "Itens requisitados");
  tabela(
    pdf,
    [
      { cabecalho: "Código", chave: "codigo" },
      { cabecalho: "Descrição", chave: "descricao" },
      { cabecalho: "Sol.", chave: "sol", alinhamento: "right" },
      { cabecalho: "Atend.", chave: "atend", alinhamento: "right" },
      { cabecalho: "Custo un.", chave: "custoUn", alinhamento: "right" },
      { cabecalho: "Subtotal", chave: "subtotal", alinhamento: "right" },
    ],
    r.itens.map((it) => ({
      codigo: it.pecaCodigo,
      descricao: it.pecaDescricao,
      sol: formatNumero(it.quantidadeSolicitada),
      atend: formatNumero(it.quantidadeAtendida),
      custoUn: formatMoeda(it.custoUnitario),
      subtotal: formatMoeda(it.quantidadeAtendida * it.custoUnitario),
    })),
    {
      totalLinha: {
        codigo: "",
        descricao: "TOTAL ATENDIDO",
        sol: "",
        atend: "",
        custoUn: "",
        subtotal: formatMoeda(total),
      },
    },
  );

  if (totalSolicitado !== total) {
    paragrafo(
      pdf,
      `Atenção: valor solicitado de ${formatMoeda(totalSolicitado)} foi atendido parcialmente. ` +
        `Diferença de ${formatMoeda(totalSolicitado - total)} permanece pendente.`,
    );
  }

  if (r.observacoes) {
    tituloSecao(pdf, "Observações");
    paragrafo(pdf, r.observacoes);
  }

  salvar(pdf, `REQ-${r.numero.replace(/[^\w-]/g, "_")}`);
}

/* ───────────────────── SERVIÇO (RDO) ───────────────────── */

export function gerarPdfServico(s: Servico) {
  const resumo = toServicoResumo(s);
  const projeto = projetos.find((p) => p.id === s.projetoId);
  const cliente = projeto ? findCliente(projeto.clienteId) : undefined;
  const maquina = findMaquinaPesada(s.maquinaId);
  const horas = resumo.horasTrabalhadas;
  const valorHora = maquina?.valorHora ?? 0;
  const custoTotal = (horas ?? 0) * valorHora;

  const pdf = novoPdf({
    titulo: "Relatório Diário de Operação (RDO)",
    subtitulo: `${projeto?.codigo ?? "—"} · ${formatData(s.inicio)}`,
  });

  blocoCampos(
    pdf,
    [
      { rotulo: "Projeto", valor: projeto?.nome ?? "—" },
      { rotulo: "Cliente", valor: cliente?.nome ?? "—" },
      {
        rotulo: "Local",
        valor: projeto
          ? `${projeto.endereco.municipio}/${projeto.endereco.uf}`
          : "—",
      },
      { rotulo: "Status", valor: s.status },
      { rotulo: "Operador", valor: resumo.operarioNome },
      {
        rotulo: "Máquina",
        valor: `${maquina?.codigo} — ${maquina?.modelo}`,
      },
      { rotulo: "Início", valor: formatDataHora(s.inicio) },
      { rotulo: "Fim", valor: s.fim ? formatDataHora(s.fim) : "Em andamento" },
    ],
    2,
  );

  tituloSecao(pdf, "Apontamento de horímetro");
  blocoCampos(
    pdf,
    [
      {
        rotulo: "Horímetro inicial",
        valor: `${formatNumero(s.horimetroInicial)} h`,
      },
      {
        rotulo: "Horímetro final",
        valor:
          s.horimetroFinal != null
            ? `${formatNumero(s.horimetroFinal)} h`
            : "—",
      },
      {
        rotulo: "Horas trabalhadas",
        valor: horas != null ? `${horas} h` : "—",
      },
      { rotulo: "Valor / hora-máquina", valor: formatMoeda(valorHora) },
    ],
    2,
  );

  if (horas != null && horas > 0) {
    destaqueValor(
      pdf,
      "Custo bruto da operação no dia",
      formatMoeda(custoTotal),
      "verde",
    );
  }

  if (s.nomeRepresentanteCliente) {
    tituloSecao(pdf, "Autorização do cliente");
    blocoCampos(
      pdf,
      [
        {
          rotulo: "Representante",
          valor: s.nomeRepresentanteCliente,
        },
        {
          rotulo: "Assinatura registrada",
          valor: s.assinaturaClienteUrl ? "Sim (em anexo digital)" : "Não",
        },
      ],
      2,
    );
  }

  if (s.observacoes) {
    tituloSecao(pdf, "Observações da operação");
    paragrafo(pdf, s.observacoes);
  }

  pdf.cursorY += 16;
  const { doc } = pdf;
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.3);
  doc.line(30, pdf.cursorY, 90, pdf.cursorY);
  doc.line(120, pdf.cursorY, 180, pdf.cursorY);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`Operador: ${resumo.operarioNome}`, 60, pdf.cursorY + 4, {
    align: "center",
  });
  doc.text(
    `Cliente: ${s.nomeRepresentanteCliente ?? "—"}`,
    150,
    pdf.cursorY + 4,
    {
      align: "center",
    },
  );

  salvar(pdf, `RDO-${(projeto?.codigo ?? "SERV").replace(/[^\w-]/g, "_")}-${s.id.slice(-6)}`);
}

/* ───────────────────── PROJETO (relatório completo) ───────────────────── */

export function gerarPdfProjeto(p: Projeto) {
  const resumo = toProjetoResumo(p);
  const cliente = findCliente(p.clienteId);
  const servicosDoProj = servicos
    .filter((s) => s.projetoId === p.id)
    .map(toServicoResumo);
  const reqsDoProj = requisicoes
    .filter((r) => r.projetoId === p.id)
    .map(toRequisicaoResumo);
  const nfsDoProj = notasFiscais.filter((n) => n.projetoId === p.id);
  const totalHoras = servicosDoProj.reduce(
    (acc, s) => acc + (s.horasTrabalhadas ?? 0),
    0,
  );
  const custoPecas = reqsDoProj.reduce((acc, r) => acc + r.valorTotal, 0);
  const custoNF = nfsDoProj.reduce((acc, n) => acc + n.valor, 0);
  const custoMaoObra = totalHoras * 180;
  const outros = Math.max(
    p.custoRealizado - custoMaoObra - custoPecas - custoNF,
    0,
  );
  const saldo = p.orcamento - p.custoRealizado;

  const pdf = novoPdf({
    titulo: `Relatório do projeto — ${p.codigo}`,
    subtitulo: p.nome,
  });

  blocoCampos(
    pdf,
    [
      { rotulo: "Cliente", valor: cliente?.nome ?? "—" },
      {
        rotulo: "Local",
        valor: `${p.endereco.municipio}/${p.endereco.uf}`,
      },
      { rotulo: "Início", valor: formatData(p.dataInicio) },
      { rotulo: "Previsão de fim", valor: formatData(p.dataPrevistaFim) },
      {
        rotulo: "Responsável interno",
        valor: nomeUsuario(p.responsavelId),
      },
      { rotulo: "Status", valor: p.status.replace(/_/g, " ") },
    ],
    2,
  );

  kpiCards(pdf, [
    { rotulo: "Orçamento", valor: formatMoeda(p.orcamento) },
    {
      rotulo: "Realizado",
      valor: formatMoeda(p.custoRealizado),
      hint: `${resumo.percentualGasto.toFixed(0)}% consumido`,
    },
    {
      rotulo: "Horas-máquina",
      valor: `${formatNumero(totalHoras)} h`,
      hint: `${servicosDoProj.length} serviço(s)`,
    },
    {
      rotulo: "Saldo",
      valor: formatMoeda(saldo),
      hint: saldo >= 0 ? "Dentro do orçado" : "ESTOURADO",
    },
  ]);

  tituloSecao(pdf, "Composição do custo realizado");
  barChartHorizontal(
    pdf,
    "",
    [
      { rotulo: "Mão de obra (h × valor/h)", valor: custoMaoObra },
      { rotulo: "Peças e insumos (almox.)", valor: custoPecas },
      { rotulo: "Notas fiscais", valor: custoNF },
      { rotulo: "Outros / não categorizado", valor: outros },
    ],
    { cor: COR_AZUL, formatX: formatMoeda },
  );

  if (p.descricao) {
    tituloSecao(pdf, "Descrição");
    paragrafo(pdf, p.descricao);
  }

  if (servicosDoProj.length > 0) {
    tituloSecao(pdf, `Serviços executados (${servicosDoProj.length})`);
    tabela(
      pdf,
      [
        { cabecalho: "Data", chave: "data" },
        { cabecalho: "Operador", chave: "op" },
        { cabecalho: "Máquina", chave: "maq" },
        { cabecalho: "Horas", chave: "horas", alinhamento: "right" },
        { cabecalho: "Status", chave: "status" },
      ],
      servicosDoProj.map((s) => ({
        data: formatData(s.inicio),
        op: s.operarioNome,
        maq: `${s.maquinaCodigo} ${s.maquinaModelo}`,
        horas: s.horasTrabalhadas ?? "—",
        status: s.status,
      })),
    );
  }

  if (reqsDoProj.length > 0) {
    tituloSecao(pdf, `Requisições (${reqsDoProj.length})`);
    tabela(
      pdf,
      [
        { cabecalho: "Número", chave: "n" },
        { cabecalho: "Solicitante", chave: "s" },
        { cabecalho: "Itens", chave: "i", alinhamento: "right" },
        { cabecalho: "Valor", chave: "v", alinhamento: "right" },
        { cabecalho: "Status", chave: "st" },
      ],
      reqsDoProj.map((r) => ({
        n: r.numero,
        s: r.solicitanteNome,
        i: r.itens.length,
        v: formatMoeda(r.valorTotal),
        st: r.status,
      })),
      {
        totalLinha: {
          n: "",
          s: "",
          i: "",
          v: formatMoeda(custoPecas),
          st: "TOTAL",
        },
      },
    );
  }

  if (nfsDoProj.length > 0) {
    tituloSecao(pdf, `Notas fiscais (${nfsDoProj.length})`);
    tabela(
      pdf,
      [
        { cabecalho: "Número", chave: "n" },
        { cabecalho: "Tipo", chave: "t" },
        { cabecalho: "Fornecedor", chave: "f" },
        { cabecalho: "Data", chave: "d" },
        { cabecalho: "Valor", chave: "v", alinhamento: "right" },
      ],
      nfsDoProj.map((n) => ({
        n: n.numero,
        t: ROTULOS_TIPO_NF[n.tipo],
        f: n.fornecedor,
        d: formatData(n.data),
        v: formatMoeda(n.valor),
      })),
      {
        totalLinha: {
          n: "",
          t: "",
          f: "",
          d: "TOTAL",
          v: formatMoeda(custoNF),
        },
      },
    );
  }

  salvar(pdf, `Projeto-${p.codigo}`);
}

/* ───────────────────── RELATÓRIOS GERENCIAIS ───────────────────── */

export function gerarRelatorioMargemProjetos() {
  const ativos = projetos.filter((p) => p.status === "EM_ANDAMENTO");
  const totalOrc = ativos.reduce((a, p) => a + p.orcamento, 0);
  const totalReal = ativos.reduce((a, p) => a + p.custoRealizado, 0);
  const margem = totalOrc - totalReal;

  const pdf = novoPdf({
    titulo: "Margem por projeto",
    subtitulo: `Análise consolidada — ${formatData(new Date().toISOString())}`,
  });

  kpiCards(pdf, [
    { rotulo: "Projetos ativos", valor: String(ativos.length) },
    { rotulo: "Orçado total", valor: formatMoeda(totalOrc) },
    { rotulo: "Realizado total", valor: formatMoeda(totalReal) },
    {
      rotulo: "Margem prevista",
      valor: formatMoeda(margem),
      hint: `${((margem / Math.max(1, totalOrc)) * 100).toFixed(0)}% do orçado`,
    },
  ]);

  tituloSecao(pdf, "Orçado × Realizado por projeto");
  barChart(
    pdf,
    "",
    ativos.map((p) => ({
      rotulo: p.codigo.replace("PRJ-2026-", "P"),
      valores: [p.orcamento, p.custoRealizado],
    })),
    [
      { nome: "Orçado", cor: COR_AZUL },
      { nome: "Realizado", cor: COR_AMBAR },
    ],
    { altura: 55, formatY: (v) => `${(v / 1000).toFixed(0)}k` },
  );

  tituloSecao(pdf, "Detalhamento");
  tabela(
    pdf,
    [
      { cabecalho: "Projeto", chave: "cod" },
      { cabecalho: "Cliente", chave: "cli" },
      { cabecalho: "Orçado", chave: "orc", alinhamento: "right" },
      { cabecalho: "Realizado", chave: "rea", alinhamento: "right" },
      { cabecalho: "Margem", chave: "mrg", alinhamento: "right" },
      { cabecalho: "%", chave: "pct", alinhamento: "right" },
    ],
    ativos
      .map((p) => {
        const m = p.orcamento - p.custoRealizado;
        const pct = (m / Math.max(1, p.orcamento)) * 100;
        return {
          cod: p.codigo,
          cli: findCliente(p.clienteId)?.nome ?? "—",
          orc: formatMoeda(p.orcamento),
          rea: formatMoeda(p.custoRealizado),
          mrg: formatMoeda(m),
          pct: `${pct.toFixed(0)}%`,
        };
      })
      .sort((a, b) =>
        Number(b.pct.replace("%", "")) - Number(a.pct.replace("%", "")),
      ),
    {
      totalLinha: {
        cod: "",
        cli: "TOTAL",
        orc: formatMoeda(totalOrc),
        rea: formatMoeda(totalReal),
        mrg: formatMoeda(margem),
        pct: `${((margem / Math.max(1, totalOrc)) * 100).toFixed(0)}%`,
      },
    },
  );

  paragrafo(
    pdf,
    "Relatório gerado a partir dos custos consolidados de mão de obra, peças do almoxarifado e notas fiscais lançadas. " +
      "Margem percentual = (Orçado − Realizado) / Orçado.",
  );

  salvar(pdf, "Relatorio-Margem-Projetos");
}

export function gerarRelatorioProdutividadeMaquinas() {
  const pdf = novoPdf({
    titulo: "Produtividade por máquina",
    subtitulo: "Horímetro, manutenções e disponibilidade",
  });

  const horasPorMaq = maquinasPesadas.map((m) => {
    const horasNoMes = servicos
      .filter((s) => s.maquinaId === m.id)
      .reduce(
        (acc, s) =>
          acc +
          (s.horimetroFinal != null
            ? s.horimetroFinal - s.horimetroInicial
            : 0),
        0,
      );
    return { maquina: m, horasNoMes };
  });

  const totalHoras = horasPorMaq.reduce((a, x) => a + x.horasNoMes, 0);
  const emOp = maquinasPesadas.filter((m) => m.status === "EM_OPERACAO").length;
  const valorTotalGerado = horasPorMaq.reduce(
    (a, x) => a + x.horasNoMes * x.maquina.valorHora,
    0,
  );

  kpiCards(pdf, [
    {
      rotulo: "Frota total",
      valor: String(maquinasPesadas.length),
      hint: `${emOp} em operação`,
    },
    {
      rotulo: "Horas operadas",
      valor: `${formatNumero(totalHoras)} h`,
      hint: "últimos 30 dias",
    },
    {
      rotulo: "Receita estimada",
      valor: formatMoeda(valorTotalGerado),
      hint: "horas × valor/h",
    },
  ]);

  tituloSecao(pdf, "Horímetro acumulado por máquina");
  barChartHorizontal(
    pdf,
    "",
    maquinasPesadas
      .map((m) => ({
        rotulo: `${m.codigo} ${m.modelo}`,
        valor: m.horimetroAtual,
      }))
      .sort((a, b) => b.valor - a.valor),
    { cor: COR_AZUL, formatX: (v) => `${formatNumero(v)} h` },
  );

  tituloSecao(pdf, "Detalhamento");
  tabela(
    pdf,
    [
      { cabecalho: "Cód.", chave: "c" },
      { cabecalho: "Modelo", chave: "m" },
      { cabecalho: "Tipo", chave: "t" },
      { cabecalho: "Horím.", chave: "h", alinhamento: "right" },
      { cabecalho: "h/Mês", chave: "hm", alinhamento: "right" },
      { cabecalho: "R$/h", chave: "vh", alinhamento: "right" },
      { cabecalho: "Status", chave: "st" },
    ],
    horasPorMaq.map(({ maquina: m, horasNoMes }) => ({
      c: m.codigo,
      m: m.modelo,
      t: ROTULOS_TIPO_MAQUINA[m.tipo],
      h: formatNumero(m.horimetroAtual),
      hm: formatNumero(horasNoMes),
      vh: formatMoeda(m.valorHora),
      st: m.status.replace(/_/g, " "),
    })),
  );

  salvar(pdf, "Relatorio-Produtividade-Maquinas");
}

export function gerarRelatorioConsumoAlmoxarifado() {
  const pdf = novoPdf({
    titulo: "Consumo de almoxarifado",
    subtitulo: "Peças requisitadas e valor movimentado",
  });

  type Consumo = { codigo: string; descricao: string; qtd: number; valor: number };
  const consumoMap = new Map<string, Consumo>();
  requisicoes.forEach((r) => {
    r.itens.forEach((it) => {
      const c = consumoMap.get(it.pecaCodigo) ?? {
        codigo: it.pecaCodigo,
        descricao: it.pecaDescricao,
        qtd: 0,
        valor: 0,
      };
      c.qtd += it.quantidadeAtendida;
      c.valor += it.quantidadeAtendida * it.custoUnitario;
      consumoMap.set(it.pecaCodigo, c);
    });
  });
  const consumoTop = Array.from(consumoMap.values()).sort(
    (a, b) => b.valor - a.valor,
  );
  const totalMov = consumoTop.reduce((a, c) => a + c.valor, 0);
  const valorEstoque = pecas.reduce(
    (a, p) => a + p.estoque * p.custoUnitario,
    0,
  );
  const abaixoMin = pecas.filter((p) => p.estoque < p.estoqueMinimo);

  kpiCards(pdf, [
    { rotulo: "SKUs", valor: String(pecas.length), hint: "no catálogo" },
    {
      rotulo: "Valor em estoque",
      valor: formatMoeda(valorEstoque),
      hint: "custo × qtd",
    },
    {
      rotulo: "Movimentado",
      valor: formatMoeda(totalMov),
      hint: "últimas requisições",
    },
    {
      rotulo: "Abaixo do mínimo",
      valor: String(abaixoMin.length),
      hint: "exigem reposição",
    },
  ]);

  tituloSecao(pdf, "Top peças movimentadas (R$)");
  barChartHorizontal(
    pdf,
    "",
    consumoTop.slice(0, 8).map((c) => ({
      rotulo: c.codigo,
      valor: c.valor,
    })),
    { cor: COR_CIANO, formatX: formatMoeda },
  );

  if (abaixoMin.length > 0) {
    tituloSecao(pdf, "Alerta de reposição");
    tabela(
      pdf,
      [
        { cabecalho: "Código", chave: "c" },
        { cabecalho: "Descrição", chave: "d" },
        { cabecalho: "Estoque", chave: "e", alinhamento: "right" },
        { cabecalho: "Mínimo", chave: "m", alinhamento: "right" },
        { cabecalho: "Faltam", chave: "f", alinhamento: "right" },
      ],
      abaixoMin.map((p) => ({
        c: p.codigo,
        d: p.descricao,
        e: `${formatNumero(p.estoque)} ${p.unidade}`,
        m: `${formatNumero(p.estoqueMinimo)} ${p.unidade}`,
        f: `${formatNumero(p.estoqueMinimo - p.estoque)} ${p.unidade}`,
      })),
    );
  }

  tituloSecao(pdf, "Detalhamento de consumo");
  tabela(
    pdf,
    [
      { cabecalho: "Código", chave: "c" },
      { cabecalho: "Descrição", chave: "d" },
      { cabecalho: "Qtd", chave: "q", alinhamento: "right" },
      { cabecalho: "Valor", chave: "v", alinhamento: "right" },
    ],
    consumoTop.map((c) => ({
      c: c.codigo,
      d: c.descricao,
      q: formatNumero(c.qtd),
      v: formatMoeda(c.valor),
    })),
    {
      totalLinha: {
        c: "",
        d: "TOTAL MOVIMENTADO",
        q: "",
        v: formatMoeda(totalMov),
      },
    },
  );

  salvar(pdf, "Relatorio-Consumo-Almoxarifado");
}

export function gerarRelatorioCustosClientes() {
  const pdf = novoPdf({
    titulo: "Custos por cliente",
    subtitulo: "Volume contratado, custos diretos e margem média",
  });

  type Linha = {
    cliente: string;
    projetos: number;
    orcado: number;
    realizado: number;
  };
  const map = new Map<string, Linha>();
  projetos.forEach((p) => {
    const c = findCliente(p.clienteId);
    if (!c) return;
    const l = map.get(c.id) ?? {
      cliente: c.nome,
      projetos: 0,
      orcado: 0,
      realizado: 0,
    };
    l.projetos += 1;
    l.orcado += p.orcamento;
    l.realizado += p.custoRealizado;
    map.set(c.id, l);
  });
  const lista = Array.from(map.values()).sort((a, b) => b.orcado - a.orcado);
  const totOrc = lista.reduce((a, l) => a + l.orcado, 0);
  const totReal = lista.reduce((a, l) => a + l.realizado, 0);

  kpiCards(pdf, [
    { rotulo: "Clientes ativos", valor: String(lista.length) },
    {
      rotulo: "Volume contratado",
      valor: formatMoeda(totOrc),
      hint: "Σ orçamentos",
    },
    {
      rotulo: "Já realizado",
      valor: formatMoeda(totReal),
      hint: `${((totReal / Math.max(1, totOrc)) * 100).toFixed(0)}% executado`,
    },
  ]);

  tituloSecao(pdf, "Volume por cliente (R$)");
  barChartHorizontal(
    pdf,
    "",
    lista.map((l) => ({ rotulo: l.cliente, valor: l.orcado })),
    { cor: COR_VERDE, formatX: formatMoeda },
  );

  tituloSecao(pdf, "Detalhamento");
  tabela(
    pdf,
    [
      { cabecalho: "Cliente", chave: "c" },
      { cabecalho: "Projetos", chave: "p", alinhamento: "right" },
      { cabecalho: "Orçado", chave: "o", alinhamento: "right" },
      { cabecalho: "Realizado", chave: "r", alinhamento: "right" },
      { cabecalho: "Margem", chave: "m", alinhamento: "right" },
    ],
    lista.map((l) => ({
      c: l.cliente,
      p: l.projetos,
      o: formatMoeda(l.orcado),
      r: formatMoeda(l.realizado),
      m: formatMoeda(l.orcado - l.realizado),
    })),
    {
      totalLinha: {
        c: "TOTAL",
        p: "",
        o: formatMoeda(totOrc),
        r: formatMoeda(totReal),
        m: formatMoeda(totOrc - totReal),
      },
    },
  );

  salvar(pdf, "Relatorio-Custos-Clientes");
}

export function gerarRelatorioManutencaoPreventiva() {
  const pdf = novoPdf({
    titulo: "Manutenção preventiva — previsão",
    subtitulo: "Quando a próxima parada técnica deve ser agendada",
  });

  const lista = maquinasPesadas
    .map((m) => ({
      m,
      horasFalt: horasParaProximaManutencao(m),
      pct: percentualDoIntervalo(m),
    }))
    .sort((a, b) => a.horasFalt - b.horasFalt);

  const urgentes = lista.filter((x) => x.pct >= 80);
  const proximas = lista.filter((x) => x.pct >= 50 && x.pct < 80);

  kpiCards(pdf, [
    {
      rotulo: "Frota total",
      valor: String(maquinasPesadas.length),
    },
    {
      rotulo: "Urgentes",
      valor: String(urgentes.length),
      hint: "≥ 80% do intervalo",
    },
    {
      rotulo: "Atenção",
      valor: String(proximas.length),
      hint: "50–80% do intervalo",
    },
    {
      rotulo: "Tranquilas",
      valor: String(lista.length - urgentes.length - proximas.length),
      hint: "< 50%",
    },
  ]);

  if (urgentes.length > 0) {
    tituloSecao(pdf, "Manutenção urgente");
    tabela(
      pdf,
      [
        { cabecalho: "Cód.", chave: "c" },
        { cabecalho: "Modelo", chave: "m" },
        { cabecalho: "Horímetro", chave: "h", alinhamento: "right" },
        { cabecalho: "Última", chave: "u" },
        { cabecalho: "Faltam", chave: "f", alinhamento: "right" },
        { cabecalho: "% interv.", chave: "p", alinhamento: "right" },
      ],
      urgentes.map((x) => ({
        c: x.m.codigo,
        m: x.m.modelo,
        h: `${formatNumero(x.m.horimetroAtual)} h`,
        u: x.m.ultimaManutencao ? formatData(x.m.ultimaManutencao) : "—",
        f: `${formatNumero(x.horasFalt)} h`,
        p: `${x.pct.toFixed(0)}%`,
      })),
    );
  }

  tituloSecao(pdf, "Calendário completo de manutenção");
  tabela(
    pdf,
    [
      { cabecalho: "Cód.", chave: "c" },
      { cabecalho: "Modelo", chave: "m" },
      { cabecalho: "Tipo", chave: "t" },
      { cabecalho: "Horím.", chave: "h", alinhamento: "right" },
      { cabecalho: "Intervalo", chave: "i", alinhamento: "right" },
      { cabecalho: "Faltam", chave: "f", alinhamento: "right" },
      { cabecalho: "%", chave: "p", alinhamento: "right" },
    ],
    lista.map((x) => ({
      c: x.m.codigo,
      m: x.m.modelo,
      t: ROTULOS_TIPO_MAQUINA[x.m.tipo],
      h: `${formatNumero(x.m.horimetroAtual)} h`,
      i: `${x.m.intervaloManutencaoHoras} h`,
      f: `${formatNumero(x.horasFalt)} h`,
      p: `${x.pct.toFixed(0)}%`,
    })),
  );

  paragrafo(
    pdf,
    "Sugestão operacional: agendar paradas das máquinas com % ≥ 80 nos próximos 7 dias. " +
      "Para máquinas em operação contínua, considerar revezamento com unidades disponíveis.",
  );

  salvar(pdf, "Relatorio-Manutencao-Preventiva");
}

export function gerarRelatorioOperarios() {
  const pdf = novoPdf({
    titulo: "Produtividade dos operários",
    subtitulo: "Horas trabalhadas, serviços e CNH",
  });

  const operarios = projetos
    .flatMap((p) => p.operariosAlocadosIds)
    .filter((id, i, arr) => arr.indexOf(id) === i)
    .map((id) => findUsuario(id))
    .filter((u): u is NonNullable<typeof u> => Boolean(u));

  const todosOps = [
    ...operarios,
    ...["01HXY00000000000000000OPE1", "01HXY00000000000000000OPE2", "01HXY00000000000000000OPE3"]
      .map(findUsuario)
      .filter((u): u is NonNullable<typeof u> => Boolean(u)),
  ].filter((u, i, arr) => arr.findIndex((x) => x.id === u.id) === i);

  const dados = todosOps.map((u) => {
    const svc = servicos.filter((s) => s.operarioId === u.id);
    const horas = svc.reduce(
      (a, s) =>
        a + (s.horimetroFinal != null ? s.horimetroFinal - s.horimetroInicial : 0),
      0,
    );
    const vencida = u.cnhValidade && new Date(u.cnhValidade) < new Date();
    return { u, svc: svc.length, horas, vencida };
  });

  kpiCards(pdf, [
    { rotulo: "Operários", valor: String(todosOps.length) },
    {
      rotulo: "Horas no mês",
      valor: `${formatNumero(dados.reduce((a, d) => a + d.horas, 0))} h`,
    },
    {
      rotulo: "CNH vencida",
      valor: String(dados.filter((d) => d.vencida).length),
      hint: "exige renovação",
    },
  ]);

  tituloSecao(pdf, "Horas por operário");
  barChartHorizontal(
    pdf,
    "",
    dados
      .filter((d) => d.horas > 0)
      .map((d) => ({
        rotulo: d.u.nome,
        valor: d.horas,
      })),
    { cor: COR_AMBAR, formatX: (v) => `${formatNumero(v)} h` },
  );

  tituloSecao(pdf, "Equipe operacional");
  tabela(
    pdf,
    [
      { cabecalho: "Nome", chave: "n" },
      { cabecalho: "CPF", chave: "cpf" },
      { cabecalho: "CNH", chave: "cnh" },
      { cabecalho: "Validade CNH", chave: "val" },
      { cabecalho: "Serviços", chave: "svc", alinhamento: "right" },
      { cabecalho: "Horas", chave: "h", alinhamento: "right" },
    ],
    dados.map((d) => ({
      n: d.u.nome,
      cpf: d.u.cpf ?? "—",
      cnh: d.u.cnh ?? "—",
      val: d.u.cnhValidade
        ? `${formatData(d.u.cnhValidade)}${d.vencida ? " ⚠" : ""}`
        : "—",
      svc: d.svc,
      h: formatNumero(d.horas),
    })),
  );

  salvar(pdf, "Relatorio-Operarios");
}

/* ───────────────────── ROTEIROS DE TRABALHO ───────────────────── */

export function gerarRoteiroDoDia(operarioId: string) {
  const u = findUsuario(operarioId);
  if (!u) return;
  const meus = servicos.filter((s) => s.operarioId === operarioId);
  const ativo = meus.find((s) => s.status === "EM_ANDAMENTO");

  const pdf = novoPdf({
    titulo: `Roteiro do operador — ${u.nome}`,
    subtitulo: formatData(new Date().toISOString()),
  });

  blocoCampos(
    pdf,
    [
      { rotulo: "Operador", valor: u.nome },
      { rotulo: "CPF", valor: u.cpf ?? "—" },
      { rotulo: "CNH", valor: u.cnh ?? "—" },
      { rotulo: "Telefone", valor: u.telefone ?? "—" },
      { rotulo: "Especialidade", valor: u.especialidade ?? "—" },
      {
        rotulo: "Validade CNH",
        valor: u.cnhValidade ? formatData(u.cnhValidade) : "—",
      },
    ],
    2,
  );

  if (ativo) {
    const projeto = projetos.find((p) => p.id === ativo.projetoId);
    const maq = findMaquinaPesada(ativo.maquinaId);
    tituloSecao(pdf, "Serviço em andamento");
    blocoCampos(
      pdf,
      [
        { rotulo: "Projeto", valor: projeto?.nome ?? "—" },
        { rotulo: "Código", valor: projeto?.codigo ?? "—" },
        {
          rotulo: "Local",
          valor: projeto
            ? `${projeto.endereco.municipio}/${projeto.endereco.uf}`
            : "—",
        },
        { rotulo: "Máquina", valor: `${maq?.codigo} ${maq?.modelo}` },
        {
          rotulo: "Início",
          valor: `${formatData(ativo.inicio)} ${formatHora(ativo.inicio)}`,
        },
        {
          rotulo: "Horímetro inicial",
          valor: `${formatNumero(ativo.horimetroInicial)} h`,
        },
      ],
      2,
    );
  }

  tituloSecao(pdf, "Checklist de segurança (preencher em campo)");
  const itens = [
    "Vestuário e EPI completos e em bom estado",
    "Verificação visual da máquina (vazamentos, pneus, esteiras)",
    "Nível de óleo e combustível",
    "Funcionamento dos comandos hidráulicos",
    "Sistema de freios e luzes",
    "Cinto de segurança funcionando",
    "Buzina e alarme de ré",
    "Extintor de incêndio dentro da validade",
    "Documentação da máquina em dia",
    "Área de operação isolada / sinalizada",
  ];
  itens.forEach((t) => {
    const { doc } = pdf;
    if (pdf.cursorY > 270) {
      doc.addPage();
      pdf.cursorY = 20;
    }
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.4);
    doc.rect(14, pdf.cursorY - 3, 4, 4);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(t, 21, pdf.cursorY);
    pdf.cursorY += 7;
  });

  pdf.cursorY += 8;
  const { doc } = pdf;
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.3);
  doc.line(40, pdf.cursorY, 100, pdf.cursorY);
  doc.line(120, pdf.cursorY, 180, pdf.cursorY);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text("Assinatura do operador", 70, pdf.cursorY + 4, { align: "center" });
  doc.text("Visto do supervisor", 150, pdf.cursorY + 4, { align: "center" });

  salvar(pdf, `Roteiro-${u.nome.replace(/\s+/g, "_")}`);
}
