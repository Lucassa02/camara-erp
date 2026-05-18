"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  type AreaConfig,
  areasDoPerfil,
  detectarAreaPorPath,
} from "@/interface/navigation/rotas";
import { useSessao } from "@/shared/sessao";

export function Sidebar() {
  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
      <SidebarContent />
    </aside>
  );
}

export function SidebarContent({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { usuario } = useSessao();
  if (!usuario) return null;

  const area = detectarAreaPorPath(pathname) ?? areasDoPerfil(usuario.perfil)[0];

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2.5 px-5 h-16 border-b border-sidebar-border shrink-0">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
          <Building2 className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold">Câmara</div>
          <div className="text-[11px] text-sidebar-foreground/60 uppercase tracking-wider">
            ERP Integrado
          </div>
        </div>
      </div>

      <div className="px-3 pt-4 pb-2 shrink-0">
        <AreaPill area={area} />
      </div>

      <nav className="flex-1 px-3 pt-2 pb-4 overflow-y-auto scrollbar-thin min-h-0">
        {area.secoes.map((secao) => (
          <div key={secao.titulo} className="mb-5">
            <div className="px-2 mb-1.5 text-[10px] font-medium uppercase tracking-wider text-sidebar-foreground/50">
              {secao.titulo}
            </div>
            <ul className="space-y-0.5">
              {secao.itens.map((item) => {
                const Icon = item.icon;
                const ativo =
                  pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className={cn(
                        "group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors",
                        ativo
                          ? "bg-sidebar-primary text-sidebar-primary-foreground"
                          : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.badge && (
                        <Badge
                          variant={ativo ? "secondary" : "default"}
                          className="h-5 px-1.5 text-[10px]"
                        >
                          {item.badge}
                        </Badge>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}

function AreaPill({ area }: { area: AreaConfig }) {
  return (
    <div className="rounded-lg bg-sidebar-accent/40 border border-sidebar-border px-3 py-2.5">
      <div className="flex items-center gap-2">
        <span className={cn("h-2 w-2 rounded-full", corDoAcento(area.cor))} />
        <span className="text-xs font-medium uppercase tracking-wider text-sidebar-foreground/60">
          Área
        </span>
      </div>
      <div className="mt-1 text-sm font-semibold text-sidebar-foreground">
        {area.nome}
      </div>
      <div className="text-[11px] text-sidebar-foreground/55 leading-tight mt-0.5">
        {area.descricao}
      </div>
    </div>
  );
}

function corDoAcento(cor: AreaConfig["cor"]): string {
  switch (cor) {
    case "azul":
      return "bg-blue-400";
    case "ciano":
      return "bg-cyan-400";
    case "ambar":
      return "bg-amber-400";
  }
}
