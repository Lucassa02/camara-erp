"use client";

import { useState } from "react";
import { AlertTriangle, IdCard, Plus, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import {
  Campo,
  EntityFormDialog,
  Linha,
} from "@/interface/components/entity-form";
import {
  PageContainer,
  PageHeader,
} from "@/interface/layout/page-header";
import {
  cnhProximaVencer,
  cnhVencida,
  usuarios,
} from "@/infrastructure/mock-data/usuarios";
import type { Perfil } from "@/domain/shared/types";
import { rotuloPerfil } from "@/shared/perfil";
import { formatData } from "@/shared/format";

export default function UsuariosPage() {
  const [novoOpen, setNovoOpen] = useState(false);
  const operariosCnhVencida = usuarios.filter(
    (u) => u.perfil === "OPERARIO" && u.ativo && cnhVencida(u),
  ).length;
  const operariosCnhAlerta = usuarios.filter(
    (u) => u.perfil === "OPERARIO" && u.ativo && cnhProximaVencer(u),
  ).length;

  return (
    <PageContainer>
      <PageHeader
        titulo="Usuários"
        descricao="Equipe interna com acesso ao sistema."
        acoes={
          <Button onClick={() => setNovoOpen(true)}>
            <Plus className="h-4 w-4" />
            Convidar usuário
          </Button>
        }
      />

      {(operariosCnhVencida > 0 || operariosCnhAlerta > 0) && (
        <Card className="mb-4 bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900">
          <CardContent className="p-4 flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
            <div className="flex-1">
              <div className="text-sm font-medium">
                {operariosCnhVencida > 0 && (
                  <span>
                    {operariosCnhVencida} operário(s) com{" "}
                    <strong>CNH vencida</strong>
                  </span>
                )}
                {operariosCnhVencida > 0 && operariosCnhAlerta > 0 && " · "}
                {operariosCnhAlerta > 0 && (
                  <span>
                    {operariosCnhAlerta} com CNH vencendo nos próximos 90 dias
                  </span>
                )}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Agendar renovação para manter conformidade trabalhista.
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuário</TableHead>
                <TableHead>Contato</TableHead>
                <TableHead>Perfil</TableHead>
                <TableHead>CPF</TableHead>
                <TableHead>CNH</TableHead>
                <TableHead>Especialidade</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usuarios.map((u) => {
                const iniciais = u.nome
                  .split(" ")
                  .map((p) => p[0])
                  .filter(Boolean)
                  .slice(0, 2)
                  .join("")
                  .toUpperCase();
                const vencida = cnhVencida(u);
                const alerta = cnhProximaVencer(u);
                return (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                            {iniciais}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium text-sm leading-tight">
                            {u.nome}
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            {u.email}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {u.telefone ?? "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{rotuloPerfil(u.perfil)}</Badge>
                    </TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground">
                      {u.cpf ?? "—"}
                    </TableCell>
                    <TableCell>
                      {u.cnh ? (
                        <div className="flex flex-col gap-0.5">
                          <span className="text-xs font-mono inline-flex items-center gap-1.5">
                            <IdCard className="h-3 w-3" />
                            {u.cnh}
                          </span>
                          <span
                            className={cn(
                              "text-[11px]",
                              vencida && "text-rose-600 font-medium",
                              alerta && "text-amber-600 font-medium",
                              !vencida && !alerta && "text-muted-foreground",
                            )}
                          >
                            {vencida && (
                              <Badge className="bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200 text-[10px]">
                                Vencida em {formatData(u.cnhValidade!)}
                              </Badge>
                            )}
                            {alerta && !vencida && (
                              <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200 text-[10px]">
                                Vence {formatData(u.cnhValidade!)}
                              </Badge>
                            )}
                            {!vencida && !alerta && u.cnhValidade && (
                              <>Válida até {formatData(u.cnhValidade)}</>
                            )}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {u.especialidade ?? "—"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          u.ativo
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
                            : "bg-muted text-muted-foreground"
                        }
                      >
                        {u.ativo ? "Ativo" : "Inativo"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <DialogNovoUsuario open={novoOpen} onClose={() => setNovoOpen(false)} />
    </PageContainer>
  );
}

function DialogNovoUsuario({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [perfil, setPerfil] = useState<Perfil>("OPERARIO");
  const [cpf, setCpf] = useState("");
  const [cnh, setCnh] = useState("");
  const [cnhValidade, setCnhValidade] = useState("");
  const [especialidade, setEspecialidade] = useState("");

  function reset() {
    setNome("");
    setEmail("");
    setTelefone("");
    setPerfil("OPERARIO");
    setCpf("");
    setCnh("");
    setCnhValidade("");
    setEspecialidade("");
  }

  function salvar() {
    if (!nome || !email) {
      toast.error("Preencha nome e e-mail.");
      return;
    }
    if (perfil === "OPERARIO" && (!cpf || !cnh)) {
      toast.error("Operários precisam de CPF e CNH cadastrados.");
      return;
    }
    toast.success(`Convite enviado para ${email}.`);
    reset();
    onClose();
  }

  return (
    <EntityFormDialog
      open={open}
      onClose={() => {
        reset();
        onClose();
      }}
      onSubmit={salvar}
      titulo="Convidar usuário"
      descricao="O usuário receberá um e-mail para definir senha e acessar o sistema."
      icone={<UserPlus className="h-5 w-5" />}
      size="lg"
      textoSalvar="Enviar convite"
    >
      <Linha cols={2}>
        <Campo rotulo="Nome completo" htmlFor="us-nome" obrigatorio>
          <Input
            id="us-nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex: Maria Almeida"
          />
        </Campo>
        <Campo rotulo="E-mail corporativo" htmlFor="us-email" obrigatorio>
          <Input
            id="us-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@camara.com.br"
          />
        </Campo>
      </Linha>
      <Linha cols={2}>
        <Campo rotulo="Telefone" htmlFor="us-tel">
          <Input
            id="us-tel"
            value={telefone}
            onChange={(e) => setTelefone(e.target.value)}
            placeholder="(83) 99999-9999"
          />
        </Campo>
        <Campo rotulo="Perfil" obrigatorio>
          <Select
            value={perfil}
            onValueChange={(v) => setPerfil((v ?? "OPERARIO") as Perfil)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ADMIN">Administrador</SelectItem>
              <SelectItem value="ALMOXARIFE">Almoxarife</SelectItem>
              <SelectItem value="OPERARIO">Operário</SelectItem>
            </SelectContent>
          </Select>
        </Campo>
      </Linha>
      {perfil === "OPERARIO" && (
        <div className="rounded-md border bg-muted/30 p-3 space-y-3">
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
            Dados do operário
          </div>
          <Linha cols={2}>
            <Campo rotulo="CPF" htmlFor="us-cpf" obrigatorio>
              <Input
                id="us-cpf"
                value={cpf}
                onChange={(e) => setCpf(e.target.value)}
                placeholder="000.000.000-00"
              />
            </Campo>
            <Campo rotulo="CNH" htmlFor="us-cnh" obrigatorio>
              <Input
                id="us-cnh"
                value={cnh}
                onChange={(e) => setCnh(e.target.value)}
                placeholder="Número do registro"
              />
            </Campo>
          </Linha>
          <Linha cols={2}>
            <Campo rotulo="Validade da CNH" htmlFor="us-cnh-val">
              <Input
                id="us-cnh-val"
                type="date"
                value={cnhValidade}
                onChange={(e) => setCnhValidade(e.target.value)}
              />
            </Campo>
            <Campo rotulo="Especialidade" htmlFor="us-esp">
              <Input
                id="us-esp"
                value={especialidade}
                onChange={(e) => setEspecialidade(e.target.value)}
                placeholder="Ex: Escavadeira, Motoniveladora"
              />
            </Campo>
          </Linha>
        </div>
      )}
    </EntityFormDialog>
  );
}
