"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { usuarios } from "@/infrastructure/mock-data/usuarios";
import { rotaInicialPorPerfil } from "@/interface/navigation/rotas";
import { rotuloPerfil } from "@/shared/perfil";
import { useSessao } from "@/shared/sessao";

export default function LoginPage() {
  const router = useRouter();
  const { usuario, login } = useSessao();
  const [email, setEmail] = useState("roberto@camara.com.br");
  const [senha, setSenha] = useState("••••••••");

  useEffect(() => {
    if (usuario) router.replace(rotaInicialPorPerfil(usuario.perfil));
  }, [usuario, router]);

  function entrarComEmail() {
    const u = usuarios.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.ativo,
    );
    if (u) login(u.id);
  }

  function entrarComoDemo(id: string) {
    login(id);
  }

  const demos = usuarios
    .filter((u) => u.ativo)
    .slice(0, 4);

  return (
    <div className="grid min-h-svh lg:grid-cols-2 bg-background">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-sidebar text-sidebar-foreground relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
            backgroundSize: "32px 32px",
          }}
        />
        <div className="flex items-center gap-3 relative z-10">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <div className="text-lg font-semibold tracking-tight">Câmara</div>
            <div className="text-xs uppercase tracking-widest text-sidebar-foreground/60">
              ERP Integrado
            </div>
          </div>
        </div>

        <div className="relative z-10 space-y-4 max-w-md">
          <h1 className="text-3xl font-semibold tracking-tight leading-tight">
            Gestão unificada de projetos, almoxarifado e máquinas pesadas.
          </h1>
          <p className="text-sm text-sidebar-foreground/70 leading-relaxed">
            Acompanhe o custo real de cada serviço em tempo real — peças
            consumidas, horas-máquina, deslocamentos e notas fiscais
            consolidados em um só painel.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-6 text-xs text-sidebar-foreground/70">
          <Stat label="Áreas integradas" valor="3" />
          <Stat label="Projetos ativos" valor="4" />
          <Stat label="Máquinas frota" valor="14" />
        </div>
      </div>

      <div className="flex items-center justify-center p-6 lg:p-12">
        <Card className="w-full max-w-md border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-2xl">Bem-vindo</CardTitle>
            <CardDescription>
              Entre com seu e-mail corporativo para acessar o sistema.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                entrarComEmail();
              }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nome@camara.com.br"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="senha">Senha</Label>
                <Input
                  id="senha"
                  type="password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full">
                <LogIn className="h-4 w-4" />
                Entrar
              </Button>
            </form>

            <div className="relative">
              <Separator />
              <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 bg-card px-3 text-[11px] text-muted-foreground uppercase tracking-wider">
                Acesso de demonstração
              </span>
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              {demos.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => entrarComoDemo(u.id)}
                  className="flex items-center justify-between rounded-md border border-border/60 px-3 py-2 text-left hover:bg-muted transition-colors"
                >
                  <div>
                    <div className="text-sm font-medium leading-tight">
                      {u.nome}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {u.email}
                    </div>
                  </div>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-primary">
                    {rotuloPerfil(u.perfil)}
                  </span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, valor }: { label: string; valor: string }) {
  return (
    <div>
      <div className="text-2xl font-semibold text-sidebar-foreground tabular-nums">
        {valor}
      </div>
      <div className="uppercase tracking-wider mt-1">{label}</div>
    </div>
  );
}
