"use client";

import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import { ChevronsUpDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  type AreaConfig,
  areas,
  areasDoPerfil,
  detectarAreaPorPath,
} from "@/interface/navigation/rotas";
import { useSessao } from "@/shared/sessao";

function corDoAcento(cor: AreaConfig["cor"]): string {
  switch (cor) {
    case "azul":
      return "bg-blue-500";
    case "ciano":
      return "bg-cyan-500";
    case "ambar":
      return "bg-amber-500";
  }
}

export function AreaSwitcher({
  variant = "compact-mobile",
}: {
  /** "compact-mobile": esconde o texto da área no mobile (só dot + chevron)
   *  "full": sempre mostra o nome completo (use dentro da sidebar) */
  variant?: "compact-mobile" | "full";
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { usuario } = useSessao();
  if (!usuario) return null;

  const areaAtual =
    detectarAreaPorPath(pathname) ?? areasDoPerfil(usuario.perfil)[0];
  const todasAreas = areasDoPerfil(usuario.perfil);
  const podeTrocar = todasAreas.length > 1;

  if (!podeTrocar) {
    return (
      <div
        className={cn(
          "flex items-center gap-2 px-2.5 sm:px-3 h-9 rounded-md bg-muted/60 border border-border/60",
        )}
      >
        <span
          className={cn("h-2 w-2 rounded-full shrink-0", corDoAcento(areaAtual.cor))}
        />
        <span
          className={cn(
            "text-sm font-medium truncate",
            variant === "compact-mobile" && "hidden sm:inline",
          )}
        >
          {areaAtual.nome}
        </span>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Trocar de área (atual: ${areaAtual.nome})`}
        className={cn(
          "flex items-center gap-2 px-2.5 sm:px-3 h-9 rounded-md border bg-card hover:bg-muted transition-colors outline-none shrink-0",
          "focus-visible:ring-2 focus-visible:ring-ring",
          "data-[popup-open]:bg-muted",
        )}
      >
        <span
          className={cn("h-2 w-2 rounded-full shrink-0", corDoAcento(areaAtual.cor))}
        />
        <span
          className={cn(
            "text-sm font-medium truncate max-w-[120px]",
            variant === "compact-mobile" && "hidden sm:inline",
          )}
        >
          {areaAtual.nome}
        </span>
        <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        sideOffset={6}
        className="w-[min(calc(100vw-1.5rem),16rem)]"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
            Trocar de área
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {Object.values(areas)
            .filter((a) => todasAreas.some((t) => t.id === a.id))
            .map((a) => {
              const ativa = a.id === areaAtual.id;
              return (
                <DropdownMenuItem
                  key={a.id}
                  onClick={() => router.push(a.basePath + "/dashboard")}
                  className="flex items-start gap-2.5 py-2 cursor-pointer"
                >
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full mt-1.5 shrink-0",
                      corDoAcento(a.cor),
                    )}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium leading-tight">
                      {a.nome}
                    </div>
                    <div className="text-[11px] text-muted-foreground leading-tight mt-0.5 line-clamp-2">
                      {a.descricao}
                    </div>
                  </div>
                  {ativa && (
                    <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  )}
                </DropdownMenuItem>
              );
            })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
