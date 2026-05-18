const moedaFmt = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const numeroFmt = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 2,
});

const dataFmt = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const dataHoraFmt = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const horaFmt = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
});

export function formatMoeda(valor: number): string {
  return moedaFmt.format(valor);
}

export function formatNumero(valor: number): string {
  return numeroFmt.format(valor);
}

export function formatData(iso: string): string {
  return dataFmt.format(new Date(iso));
}

export function formatDataHora(iso: string): string {
  return dataHoraFmt.format(new Date(iso));
}

export function formatHora(iso: string): string {
  return horaFmt.format(new Date(iso));
}

export function formatPercentual(valor: number, digits = 0): string {
  return `${valor.toFixed(digits)}%`;
}
