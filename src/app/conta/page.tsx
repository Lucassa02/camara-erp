"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Bell,
  IdCard,
  KeyRound,
  LogOut,
  Mail,
  Phone,
  Shield,
  Smartphone,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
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
import {
  PageContainer,
  PageHeader,
} from "@/interface/layout/page-header";
import { cnhProximaVencer, cnhVencida } from "@/infrastructure/mock-data/usuarios";
import { rotuloPerfil } from "@/shared/perfil";
import { formatData } from "@/shared/format";
import { useSessao } from "@/shared/sessao";

export default function ContaPage() {
  const router = useRouter();
  const { usuario, logout } = useSessao();
  const [nome, setNome] = useState(usuario?.nome ?? "");
  const [email, setEmail] = useState(usuario?.email ?? "");
  const [telefone, setTelefone] = useState(usuario?.telefone ?? "");

  if (!usuario) return null;

  const iniciais = usuario.nome
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const cnhVenc = cnhVencida(usuario);
  const cnhAlerta = cnhProximaVencer(usuario);

  function salvar() {
    toast.success("Dados atualizados.");
  }

  function alterarSenha() {
    toast.info("Um link de troca de senha foi enviado para seu e-mail.");
  }

  return (
    <PageContainer>
      <PageHeader
        titulo="Minha conta"
        descricao="Dados pessoais, segurança e preferências."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="p-6 flex flex-col items-center text-center">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="bg-primary text-primary-foreground text-xl font-semibold">
                {iniciais}
              </AvatarFallback>
            </Avatar>
            <div className="mt-3 text-base font-semibold">{usuario.nome}</div>
            <div className="text-xs text-muted-foreground">{usuario.email}</div>
            <Badge variant="outline" className="mt-2">
              {rotuloPerfil(usuario.perfil)}
            </Badge>

            {usuario.perfil === "OPERARIO" && usuario.cnh && (
              <div className="w-full mt-5 pt-5 border-t border-border space-y-2 text-left">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                  Documentos
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <IdCard className="h-3.5 w-3.5" />
                    CNH
                  </span>
                  <span className="font-mono">{usuario.cnh}</span>
                </div>
                {usuario.cnhValidade && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Validade</span>
                    {cnhVenc ? (
                      <Badge className="bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200 text-[10px]">
                        Vencida em {formatData(usuario.cnhValidade)}
                      </Badge>
                    ) : cnhAlerta ? (
                      <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200 text-[10px]">
                        Vence {formatData(usuario.cnhValidade)}
                      </Badge>
                    ) : (
                      <span>{formatData(usuario.cnhValidade)}</span>
                    )}
                  </div>
                )}
                {usuario.especialidade && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Especialidade</span>
                    <span className="text-right max-w-[55%]">
                      {usuario.especialidade}
                    </span>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <User className="h-4 w-4" />
                Dados pessoais
              </CardTitle>
              <CardDescription>
                Mantenha seu cadastro atualizado.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  salvar();
                }}
                className="space-y-4"
              >
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="ct-nome">Nome completo</Label>
                    <Input
                      id="ct-nome"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="ct-email" className="inline-flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5" /> E-mail
                    </Label>
                    <Input
                      id="ct-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-1.5 max-w-xs">
                  <Label htmlFor="ct-tel" className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5" /> Telefone
                  </Label>
                  <Input
                    id="ct-tel"
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                  />
                </div>
                <div className="flex justify-end">
                  <Button type="submit">Salvar alterações</Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Segurança
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <LinhaAcao
                titulo="Senha"
                descricao="Última alteração há mais de 90 dias."
                acao={
                  <Button size="sm" variant="outline" onClick={alterarSenha}>
                    <KeyRound className="h-4 w-4" />
                    Alterar
                  </Button>
                }
              />
              <LinhaAcao
                titulo="Autenticação em dois fatores"
                descricao={
                  usuario.perfil === "ADMIN"
                    ? "Obrigatória para administradores"
                    : "Recomendada"
                }
                acao={
                  <Badge
                    className={
                      usuario.perfil === "ADMIN"
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
                        : "bg-muted text-muted-foreground"
                    }
                  >
                    {usuario.perfil === "ADMIN" ? "Ativa" : "Inativa"}
                  </Badge>
                }
              />
              <LinhaAcao
                titulo="Dispositivos conectados"
                descricao="Este dispositivo · sessão atual"
                acao={
                  <Badge variant="outline" className="font-mono text-[10px]">
                    <Smartphone className="h-3 w-3" />
                    1 ativo
                  </Badge>
                }
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Bell className="h-4 w-4" />
                Notificações
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <TogglePreferencia
                ativo
                titulo="Alertas críticos"
                descricao="CNH vencendo, manutenção atrasada, requisição negada"
              />
              <TogglePreferencia
                ativo={usuario.perfil !== "OPERARIO"}
                titulo="Resumo diário"
                descricao="E-mail às 08:00 com KPIs do dia anterior"
              />
              <TogglePreferencia
                ativo
                titulo="Push no celular"
                descricao="Requer instalação do app (PWA)"
              />
            </CardContent>
          </Card>

          {cnhVenc && (
            <Card className="border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30">
              <CardContent className="p-4 flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="text-sm font-medium text-rose-900 dark:text-rose-200">
                    Sua CNH está vencida
                  </div>
                  <div className="text-xs text-rose-700 dark:text-rose-300 mt-0.5">
                    Renove a habilitação para continuar operando máquinas pesadas.
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex justify-end">
            <Button
              variant="outline"
              onClick={() => {
                logout();
                router.replace("/login");
              }}
            >
              <LogOut className="h-4 w-4" />
              Sair desta conta
            </Button>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}

function LinhaAcao({
  titulo,
  descricao,
  acao,
}: {
  titulo: string;
  descricao: string;
  acao: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 border-b border-border last:border-0">
      <div className="min-w-0">
        <div className="text-sm font-medium">{titulo}</div>
        <div className="text-xs text-muted-foreground">{descricao}</div>
      </div>
      <div className="shrink-0">{acao}</div>
    </div>
  );
}

function TogglePreferencia({
  ativo,
  titulo,
  descricao,
}: {
  ativo: boolean;
  titulo: string;
  descricao: string;
}) {
  const [on, setOn] = useState(ativo);
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div className="min-w-0">
        <div className="font-medium leading-tight">{titulo}</div>
        <div className="text-xs text-muted-foreground">{descricao}</div>
      </div>
      <button
        type="button"
        onClick={() => {
          setOn(!on);
          toast.success(`${titulo}: ${!on ? "ativadas" : "desativadas"}`);
        }}
        className={
          "relative h-5 w-9 rounded-full transition-colors shrink-0 " +
          (on ? "bg-primary" : "bg-muted")
        }
        aria-pressed={on}
      >
        <span
          className={
            "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform " +
            (on ? "translate-x-4" : "translate-x-0.5")
          }
        />
      </button>
    </div>
  );
}
