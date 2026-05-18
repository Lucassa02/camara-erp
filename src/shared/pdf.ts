import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import { formatMoeda, formatData, formatDataHora, formatNumero } from "./format";

/**
 * Utilitários para geração de PDF client-side.
 * Identidade visual: header com nome da empresa em azul institucional, linha separadora,
 * rodapé com data de emissão e paginação.
 */

const COR_PRIMARIA: [number, number, number] = [37, 99, 235];
const COR_TEXTO: [number, number, number] = [15, 23, 42];
const COR_MUTED: [number, number, number] = [100, 116, 139];
const COR_LINHA: [number, number, number] = [226, 232, 240];
const COR_FUNDO_HEADER: [number, number, number] = [240, 245, 255];

const EMPRESA = {
  nome: "Câmara Construções e Serviços",
  cnpj: "12.345.678/0001-90",
  endereco: "Av. Principal, 1500 — Centro · Sapé/PB",
  telefone: "(83) 3283-1100",
  email: "contato@camara.com.br",
};

const MARGEM = 14;
const PAGE_W = 210;

export interface PdfDoc {
  doc: jsPDF;
  cursorY: number;
}

export function novoPdf(opts: { titulo: string; subtitulo?: string }): PdfDoc {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  desenharCabecalho(doc, opts.titulo, opts.subtitulo);
  return { doc, cursorY: opts.subtitulo ? 54 : 50 };
}

function desenharCabecalho(doc: jsPDF, titulo: string, subtitulo?: string) {
  doc.setFillColor(...COR_FUNDO_HEADER);
  doc.rect(0, 0, PAGE_W, 32, "F");

  doc.setFillColor(...COR_PRIMARIA);
  doc.roundedRect(MARGEM, 8, 16, 16, 2, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("CC", MARGEM + 8, 17, { align: "center", baseline: "middle" });

  doc.setTextColor(...COR_TEXTO);
  doc.setFontSize(14);
  doc.text(EMPRESA.nome, MARGEM + 22, 14);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...COR_MUTED);
  doc.text(`CNPJ ${EMPRESA.cnpj}`, MARGEM + 22, 19);
  doc.text(`${EMPRESA.endereco} · ${EMPRESA.telefone}`, MARGEM + 22, 23);

  doc.setDrawColor(...COR_PRIMARIA);
  doc.setLineWidth(0.6);
  doc.line(MARGEM, 34, PAGE_W - MARGEM, 34);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...COR_TEXTO);
  doc.text(titulo, MARGEM, 42);
  if (subtitulo) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...COR_MUTED);
    doc.text(subtitulo, MARGEM, 46.5);
  }
}

export function rodape(doc: jsPDF) {
  const totalPag = doc.getNumberOfPages();
  for (let i = 1; i <= totalPag; i++) {
    doc.setPage(i);
    doc.setDrawColor(...COR_LINHA);
    doc.setLineWidth(0.2);
    doc.line(MARGEM, 285, PAGE_W - MARGEM, 285);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...COR_MUTED);
    doc.text(
      `Emitido em ${formatDataHora(new Date().toISOString())}`,
      MARGEM,
      290,
    );
    doc.text(`Página ${i} de ${totalPag}`, PAGE_W - MARGEM, 290, {
      align: "right",
    });
  }
}

export function tituloSecao(pdf: PdfDoc, texto: string) {
  const { doc } = pdf;
  if (pdf.cursorY > 260) {
    doc.addPage();
    pdf.cursorY = 20;
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(...COR_PRIMARIA);
  doc.text(texto.toUpperCase(), MARGEM, pdf.cursorY);
  doc.setDrawColor(...COR_PRIMARIA);
  doc.setLineWidth(0.3);
  doc.line(MARGEM, pdf.cursorY + 1.5, MARGEM + 25, pdf.cursorY + 1.5);
  pdf.cursorY += 7;
}

export function paragrafo(pdf: PdfDoc, texto: string) {
  const { doc } = pdf;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...COR_TEXTO);
  const linhas = doc.splitTextToSize(texto, PAGE_W - MARGEM * 2);
  doc.text(linhas, MARGEM, pdf.cursorY);
  pdf.cursorY += linhas.length * 4.5 + 2;
}

export function blocoCampos(
  pdf: PdfDoc,
  campos: Array<{ rotulo: string; valor: string }>,
  cols: 2 | 3 = 2,
) {
  const { doc } = pdf;
  const colW = (PAGE_W - MARGEM * 2) / cols;
  campos.forEach((c, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = MARGEM + col * colW;
    const y = pdf.cursorY + row * 11;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...COR_MUTED);
    doc.text(c.rotulo.toUpperCase(), x, y);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...COR_TEXTO);
    const valor = doc.splitTextToSize(c.valor || "—", colW - 4);
    doc.text(valor[0] ?? "—", x, y + 4.5);
  });
  const linhas = Math.ceil(campos.length / cols);
  pdf.cursorY += linhas * 11 + 2;
}

export interface ColunaTabela {
  cabecalho: string;
  chave: string;
  larguraRel?: number;
  alinhamento?: "left" | "right" | "center";
}

export function tabela(
  pdf: PdfDoc,
  colunas: ColunaTabela[],
  linhas: Record<string, string | number>[],
  opts?: { totalLinha?: Record<string, string | number> },
) {
  const head = [colunas.map((c) => c.cabecalho)];
  const body = linhas.map((l) => colunas.map((c) => String(l[c.chave] ?? "")));
  const foot = opts?.totalLinha
    ? [colunas.map((c) => String(opts.totalLinha![c.chave] ?? ""))]
    : undefined;

  const columnStyles: Record<number, { halign?: "left" | "right" | "center" }> =
    {};
  colunas.forEach((c, i) => {
    if (c.alinhamento) columnStyles[i] = { halign: c.alinhamento };
  });

  autoTable(pdf.doc, {
    startY: pdf.cursorY,
    head,
    body,
    foot,
    margin: { left: MARGEM, right: MARGEM },
    styles: {
      fontSize: 8.5,
      cellPadding: 2.2,
      textColor: COR_TEXTO,
      lineColor: COR_LINHA,
      lineWidth: 0.1,
    },
    headStyles: {
      fillColor: COR_PRIMARIA,
      textColor: [255, 255, 255],
      fontSize: 8.5,
      fontStyle: "bold",
    },
    footStyles: {
      fillColor: COR_FUNDO_HEADER,
      textColor: COR_TEXTO,
      fontStyle: "bold",
    },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles,
  });

  const finalY = (pdf.doc as unknown as { lastAutoTable?: { finalY: number } })
    .lastAutoTable?.finalY;
  pdf.cursorY = (finalY ?? pdf.cursorY) + 6;
}

export function barChart(
  pdf: PdfDoc,
  titulo: string,
  data: Array<{ rotulo: string; valores: number[] }>,
  series: Array<{ nome: string; cor: [number, number, number] }>,
  opts?: { altura?: number; formatY?: (v: number) => string },
) {
  const { doc } = pdf;
  const altura = opts?.altura ?? 60;
  const margLeft = MARGEM + 18;
  const margRight = MARGEM;
  const largura = PAGE_W - margLeft - margRight;
  const startY = pdf.cursorY;

  if (titulo) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...COR_TEXTO);
    doc.text(titulo, MARGEM, startY);
    pdf.cursorY += 4;
  }

  const baseY = pdf.cursorY + altura;
  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => d.valores),
  );

  doc.setDrawColor(...COR_LINHA);
  doc.setLineWidth(0.15);
  for (let i = 0; i <= 4; i++) {
    const y = baseY - (altura * i) / 4;
    doc.line(margLeft, y, margLeft + largura, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(...COR_MUTED);
    const v = (maxVal * i) / 4;
    const t = opts?.formatY ? opts.formatY(v) : v.toFixed(0);
    doc.text(t, margLeft - 1, y + 1, { align: "right" });
  }

  const groupW = largura / data.length;
  const seriesW = (groupW * 0.7) / series.length;
  data.forEach((d, gi) => {
    const gx = margLeft + gi * groupW + groupW * 0.15;
    d.valores.forEach((v, si) => {
      const h = (v / maxVal) * altura;
      const x = gx + si * seriesW;
      doc.setFillColor(...series[si].cor);
      doc.rect(x, baseY - h, seriesW * 0.85, h, "F");
    });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(...COR_MUTED);
    doc.text(d.rotulo, gx + (groupW * 0.7) / 2, baseY + 4, {
      align: "center",
      maxWidth: groupW,
    });
  });

  let legX = margLeft;
  const legY = baseY + 10;
  doc.setFontSize(7);
  doc.setTextColor(...COR_TEXTO);
  series.forEach((s) => {
    doc.setFillColor(...s.cor);
    doc.rect(legX, legY - 2, 3, 3, "F");
    doc.text(s.nome, legX + 4.5, legY);
    legX += doc.getTextWidth(s.nome) + 12;
  });

  pdf.cursorY = legY + 6;
}

export function barChartHorizontal(
  pdf: PdfDoc,
  titulo: string,
  data: Array<{ rotulo: string; valor: number }>,
  opts?: { cor?: [number, number, number]; formatX?: (v: number) => string },
) {
  const { doc } = pdf;
  const cor = opts?.cor ?? COR_PRIMARIA;
  const margLeft = MARGEM + 50;
  const largura = PAGE_W - margLeft - MARGEM;
  const altura = data.length * 7 + 6;

  if (titulo) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...COR_TEXTO);
    doc.text(titulo, MARGEM, pdf.cursorY);
    pdf.cursorY += 4;
  }

  const max = Math.max(1, ...data.map((d) => d.valor));
  data.forEach((d, i) => {
    const y = pdf.cursorY + i * 7;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...COR_TEXTO);
    doc.text(d.rotulo, MARGEM, y + 3.5, { maxWidth: margLeft - MARGEM - 2 });

    doc.setFillColor(...COR_LINHA);
    doc.rect(margLeft, y, largura, 4.5, "F");
    doc.setFillColor(...cor);
    const w = (d.valor / max) * largura;
    doc.rect(margLeft, y, w, 4.5, "F");

    doc.setFontSize(7.5);
    doc.setTextColor(...COR_TEXTO);
    const valorTxt = opts?.formatX ? opts.formatX(d.valor) : d.valor.toFixed(0);
    doc.text(valorTxt, margLeft + largura + 1, y + 3.5);
  });

  pdf.cursorY += altura;
}

export function kpiCards(
  pdf: PdfDoc,
  kpis: Array<{ rotulo: string; valor: string; hint?: string }>,
) {
  const { doc } = pdf;
  const cols = kpis.length;
  const gap = 3;
  const colW = (PAGE_W - MARGEM * 2 - gap * (cols - 1)) / cols;
  const altura = 22;

  kpis.forEach((k, i) => {
    const x = MARGEM + i * (colW + gap);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(x, pdf.cursorY, colW, altura, 1.5, 1.5, "F");
    doc.setDrawColor(...COR_LINHA);
    doc.setLineWidth(0.15);
    doc.roundedRect(x, pdf.cursorY, colW, altura, 1.5, 1.5, "S");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(...COR_MUTED);
    doc.text(k.rotulo.toUpperCase(), x + 3, pdf.cursorY + 4.5);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(...COR_TEXTO);
    doc.text(k.valor, x + 3, pdf.cursorY + 12);
    if (k.hint) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(...COR_MUTED);
      doc.text(k.hint, x + 3, pdf.cursorY + 18);
    }
  });

  pdf.cursorY += altura + 5;
}

export function destaqueValor(
  pdf: PdfDoc,
  rotulo: string,
  valor: string,
  cor: "azul" | "verde" | "ambar" | "vermelho" = "azul",
) {
  const { doc } = pdf;
  const cores: Record<typeof cor, [number, number, number]> = {
    azul: COR_PRIMARIA,
    verde: [16, 185, 129],
    ambar: [245, 158, 11],
    vermelho: [225, 29, 72],
  };
  const c = cores[cor];
  doc.setFillColor(c[0], c[1], c[2]);
  doc.roundedRect(MARGEM, pdf.cursorY, PAGE_W - MARGEM * 2, 16, 2, 2, "F");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text(rotulo.toUpperCase(), MARGEM + 4, pdf.cursorY + 6.5);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(valor, PAGE_W - MARGEM - 4, pdf.cursorY + 11.5, { align: "right" });
  pdf.cursorY += 20;
}

export function salvar(pdf: PdfDoc, nomeArquivo: string) {
  rodape(pdf.doc);
  pdf.doc.save(`${nomeArquivo}.pdf`);
}

export const fmt = {
  moeda: formatMoeda,
  data: formatData,
  numero: formatNumero,
};
