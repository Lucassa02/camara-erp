import type { Cliente } from "@/domain/cliente/types";

const now = new Date().toISOString();

export const clientes: Cliente[] = [
  {
    id: "01HXYC0000000000000000001",
    nome: "Prefeitura Municipal de Sapé",
    documento: "08.756.345/0001-12",
    tipoDocumento: "CNPJ",
    contato: "Eng. Marcos Vinicius",
    telefone: "(83) 3283-1100",
    email: "obras@sape.pb.gov.br",
    endereco: { municipio: "Sapé", uf: "PB" },
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYC0000000000000000002",
    nome: "Construtora Litoral Norte LTDA",
    documento: "12.987.654/0001-33",
    tipoDocumento: "CNPJ",
    contato: "Ana Carolina",
    telefone: "(83) 3245-7800",
    email: "obras@litoralnorte.com.br",
    endereco: { municipio: "João Pessoa", uf: "PB" },
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYC0000000000000000003",
    nome: "Fazenda Boa Esperança",
    documento: "456.789.123-45",
    tipoDocumento: "CPF",
    contato: "Sr. Joaquim Pereira",
    telefone: "(83) 99988-1234",
    endereco: { municipio: "Areia", uf: "PB" },
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYC0000000000000000004",
    nome: "Cooperativa Agrícola do Brejo",
    documento: "23.654.987/0001-78",
    tipoDocumento: "CNPJ",
    contato: "Eng. Luís Felipe",
    telefone: "(83) 3362-4500",
    email: "obras@coopbrejo.com.br",
    endereco: { municipio: "Bananeiras", uf: "PB" },
    criadoEm: now,
    atualizadoEm: now,
  },
  {
    id: "01HXYC0000000000000000005",
    nome: "Mineradora São José",
    documento: "34.567.890/0001-22",
    tipoDocumento: "CNPJ",
    contato: "Geól. Roberto Falcão",
    telefone: "(83) 3421-9900",
    email: "operacoes@minsj.com.br",
    endereco: { municipio: "Picuí", uf: "PB" },
    criadoEm: now,
    atualizadoEm: now,
  },
];

export function findCliente(id: string): Cliente | undefined {
  return clientes.find((c) => c.id === id);
}

export function nomeCliente(id: string): string {
  return findCliente(id)?.nome ?? "—";
}
