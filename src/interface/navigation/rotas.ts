import type { Perfil } from "@/domain/shared/types";
import type { LucideIcon } from "lucide-react";
import {
  Boxes,
  ClipboardList,
  ClipboardCheck,
  FileText,
  Gauge,
  History,
  LayoutDashboard,
  PenLine,
  Receipt,
  Settings,
  Truck,
  Users,
  Wrench,
  FolderKanban,
  PackageSearch,
  Building2,
  PlayCircle,
} from "lucide-react";

export interface ItemMenu {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
}

export interface SecaoMenu {
  titulo: string;
  itens: ItemMenu[];
}

export interface AreaConfig {
  id: "admin" | "almoxarifado" | "operacoes";
  nome: string;
  descricao: string;
  cor: "azul" | "ciano" | "ambar";
  basePath: string;
  secoes: SecaoMenu[];
}

export const areas: Record<AreaConfig["id"], AreaConfig> = {
  admin: {
    id: "admin",
    nome: "Administração",
    descricao: "Visão consolidada e gestão de projetos",
    cor: "azul",
    basePath: "/admin",
    secoes: [
      {
        titulo: "Visão geral",
        itens: [
          { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
          { label: "Projetos", href: "/admin/projetos", icon: FolderKanban },
        ],
      },
      {
        titulo: "Cadastros",
        itens: [
          { label: "Clientes", href: "/admin/clientes", icon: Building2 },
          { label: "Usuários", href: "/admin/usuarios", icon: Users },
          { label: "Máquinas", href: "/admin/maquinas", icon: Truck },
        ],
      },
      {
        titulo: "Sistema",
        itens: [
          { label: "Relatórios", href: "/admin/relatorios", icon: FileText },
          { label: "Configurações", href: "/admin/configuracoes", icon: Settings },
        ],
      },
    ],
  },
  almoxarifado: {
    id: "almoxarifado",
    nome: "Almoxarifado",
    descricao: "Estoque, peças e máquinas leves",
    cor: "ciano",
    basePath: "/almoxarifado",
    secoes: [
      {
        titulo: "Operação",
        itens: [
          { label: "Dashboard", href: "/almoxarifado/dashboard", icon: LayoutDashboard },
          { label: "Requisições", href: "/almoxarifado/requisicoes", icon: ClipboardList, badge: "2" },
        ],
      },
      {
        titulo: "Estoque",
        itens: [
          { label: "Peças", href: "/almoxarifado/pecas", icon: PackageSearch },
          { label: "Máquinas leves", href: "/almoxarifado/maquinas-leves", icon: Wrench },
          { label: "Movimentações", href: "/almoxarifado/movimentacoes", icon: Boxes },
        ],
      },
    ],
  },
  operacoes: {
    id: "operacoes",
    nome: "Operações",
    descricao: "Serviços em campo e máquinas pesadas",
    cor: "ambar",
    basePath: "/operacoes",
    secoes: [
      {
        titulo: "Meu dia",
        itens: [
          { label: "Dashboard", href: "/operacoes/dashboard", icon: LayoutDashboard },
          { label: "Iniciar serviço", href: "/operacoes/iniciar-servico", icon: PlayCircle },
          { label: "Serviço ativo", href: "/operacoes/servico-ativo", icon: Gauge },
          { label: "Checklist pré-uso", href: "/operacoes/checklist", icon: ClipboardCheck },
        ],
      },
      {
        titulo: "Registros",
        itens: [
          { label: "Assinatura cliente", href: "/operacoes/assinatura", icon: PenLine },
          { label: "Notas fiscais", href: "/operacoes/notas-fiscais", icon: Receipt },
          { label: "Histórico", href: "/operacoes/historico", icon: History },
        ],
      },
    ],
  },
};

export function areasDoPerfil(perfil: Perfil): AreaConfig[] {
  if (perfil === "ADMIN") return [areas.admin, areas.almoxarifado, areas.operacoes];
  if (perfil === "ALMOXARIFE") return [areas.almoxarifado];
  return [areas.operacoes];
}

export function rotaInicialPorPerfil(perfil: Perfil): string {
  if (perfil === "ADMIN") return "/admin/dashboard";
  if (perfil === "ALMOXARIFE") return "/almoxarifado/dashboard";
  return "/operacoes/dashboard";
}

export function detectarAreaPorPath(pathname: string): AreaConfig | null {
  if (pathname.startsWith("/admin")) return areas.admin;
  if (pathname.startsWith("/almoxarifado")) return areas.almoxarifado;
  if (pathname.startsWith("/operacoes")) return areas.operacoes;
  return null;
}
