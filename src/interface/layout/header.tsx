"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Bell, LogOut, Menu, Search } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { AreaSwitcher } from "@/interface/layout/area-switcher";
import {
  contarNaoLidas,
  notificacoesPorPerfil,
} from "@/shared/notificacoes";
import { useSessao } from "@/shared/sessao";
import { rotuloPerfil } from "@/shared/perfil";

export function Header({ onAbrirMenu }: { onAbrirMenu?: () => void }) {
  const router = useRouter();
  const { usuario, logout } = useSessao();
  const [busca, setBusca] = useState("");
  if (!usuario) return null;

  const iniciais = usuario.nome
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const notificacoes = useMemo(
    () => notificacoesPorPerfil(usuario),
    [usuario],
  );
  const naoLidas = contarNaoLidas(notificacoes);

  function buscar(e: React.FormEvent) {
    e.preventDefault();
    if (!busca.trim()) return;
    toast.info(`Buscando "${busca}"...`, {
      description: "Busca global disponível após integração com backend.",
    });
  }

  return (
    <header className="h-16 border-b bg-card flex items-center px-3 sm:px-4 lg:px-6 gap-2 sm:gap-3 lg:gap-4">
      <Button
        size="icon"
        variant="ghost"
        className="lg:hidden shrink-0"
        onClick={onAbrirMenu}
        aria-label="Abrir menu"
      >
        <Menu className="h-5 w-5" />
      </Button>

      <AreaSwitcher />
      <Separator orientation="vertical" className="h-6 hidden md:block" />

      <form
        onSubmit={buscar}
        className="relative flex-1 max-w-md hidden md:block"
      >
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Buscar projetos, peças, máquinas..."
          className="pl-9 bg-muted/40 border-muted"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
      </form>

      <div className="flex-1 md:hidden" />

      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        <DropdownMenu>
          <DropdownMenuTrigger className="relative h-9 w-9 inline-flex items-center justify-center rounded-md hover:bg-muted transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Bell className="h-5 w-5" />
            {naoLidas > 0 && (
              <Badge className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1 text-[10px]">
                {naoLidas}
              </Badge>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            sideOffset={6}
            className="w-[min(calc(100vw-1.5rem),20rem)]"
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex items-center justify-between">
                <span>Notificações</span>
                <button
                  type="button"
                  className="text-[11px] text-primary hover:underline font-normal"
                  onClick={() => toast.success("Notificações marcadas como lidas")}
                >
                  Marcar todas como lidas
                </button>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="max-h-80 overflow-y-auto">
                {notificacoes.length === 0 && (
                  <div className="px-3 py-6 text-center text-xs text-muted-foreground">
                    Nenhuma notificação no momento.
                  </div>
                )}
                {notificacoes.map((n) => (
                  <DropdownMenuItem
                    key={n.id}
                    onClick={() => {
                      if (n.href) router.push(n.href);
                    }}
                    className="flex flex-col items-start gap-0.5 py-2.5"
                  >
                    <div className="flex items-center gap-2 w-full">
                      {n.prioridade === "alta" && (
                        <AlertTriangle className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                      )}
                      {n.prioridade === "media" && (
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
                      )}
                      {n.prioridade === "baixa" && (
                        <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40 shrink-0" />
                      )}
                      <span
                        className={cn(
                          "text-sm leading-tight flex-1 truncate",
                          n.prioridade === "alta" ? "font-semibold" : "font-medium",
                        )}
                      >
                        {n.titulo}
                      </span>
                    </div>
                    {n.descricao && (
                      <span className="text-xs text-muted-foreground line-clamp-2 pl-5">
                        {n.descricao}
                      </span>
                    )}
                  </DropdownMenuItem>
                ))}
              </div>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label="Menu da conta"
            className="flex items-center gap-2 hover:bg-muted rounded-md p-1 sm:pr-2.5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0"
          >
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
                {iniciais}
              </AvatarFallback>
            </Avatar>
            <div className="hidden md:flex flex-col items-start leading-tight">
              <span className="text-sm font-medium truncate max-w-[140px]">
                {usuario.nome}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {rotuloPerfil(usuario.perfil)}
              </span>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            sideOffset={6}
            className="w-[min(calc(100vw-1.5rem),14rem)]"
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel>
                <div className="flex flex-col leading-tight">
                  <span className="font-medium">{usuario.nome}</span>
                  <span className="text-xs text-muted-foreground font-normal">
                    {usuario.email}
                  </span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/conta")}>
                Minha conta
              </DropdownMenuItem>
              {usuario.perfil === "ADMIN" && (
                <DropdownMenuItem
                  onClick={() => router.push("/admin/configuracoes")}
                >
                  Configurações
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                onClick={() => {
                  logout();
                  router.replace("/login");
                }}
              >
                <LogOut className="h-4 w-4" />
                Sair
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
