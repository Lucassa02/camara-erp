"use client";

import { useState } from "react";
import { Plus, Wrench } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { StatusMaquinaBadge } from "@/interface/components/status-badge";
import {
  Campo,
  EntityFormDialog,
  Linha,
} from "@/interface/components/entity-form";
import {
  PageContainer,
  PageHeader,
} from "@/interface/layout/page-header";
import { maquinasLeves } from "@/infrastructure/mock-data/maquinas";
import type { StatusMaquina } from "@/domain/maquina/types";
import { formatData } from "@/shared/format";

const CATEGORIAS = [
  "Lixadeira",
  "Parafusadeira",
  "Furadeira",
  "Serra",
  "Marteleta",
  "Compactador",
  "Gerador",
  "Outro",
];

export default function MaquinasLevesPage() {
  const [novoOpen, setNovoOpen] = useState(false);
  return (
    <PageContainer>
      <PageHeader
        titulo="Máquinas leves"
        descricao="Ferramentas e equipamentos portáteis controlados pelo almoxarifado."
        acoes={
          <Button onClick={() => setNovoOpen(true)}>
            <Plus className="h-4 w-4" />
            Nova máquina
          </Button>
        }
      />
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Última manut.</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {maquinasLeves.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="font-mono text-xs">{m.codigo}</TableCell>
                  <TableCell className="text-sm">{m.descricao}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px]">
                      {m.categoria}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <StatusMaquinaBadge status={m.status} />
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {m.ultimaManutencao ? formatData(m.ultimaManutencao) : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <DialogNovaMaquinaLeve open={novoOpen} onClose={() => setNovoOpen(false)} />
    </PageContainer>
  );
}

function DialogNovaMaquinaLeve({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [codigo, setCodigo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [categoria, setCategoria] = useState<string>("Lixadeira");
  const [status, setStatus] = useState<StatusMaquina>("DISPONIVEL");

  function reset() {
    setCodigo("");
    setDescricao("");
    setCategoria("Lixadeira");
    setStatus("DISPONIVEL");
  }

  function salvar() {
    if (!codigo || !descricao) {
      toast.error("Preencha código e descrição.");
      return;
    }
    toast.success(`Equipamento ${codigo} cadastrado.`);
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
      titulo="Cadastrar máquina leve"
      descricao="Ferramentas e equipamentos portáteis."
      icone={<Wrench className="h-5 w-5" />}
      textoSalvar="Cadastrar"
    >
      <Linha cols={2}>
        <Campo rotulo="Código" htmlFor="ml-cod" obrigatorio>
          <Input
            id="ml-cod"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="Ex: LIX-003"
          />
        </Campo>
        <Campo rotulo="Categoria" obrigatorio>
          <Select
            value={categoria}
            onValueChange={(v) => setCategoria(v ?? "Lixadeira")}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIAS.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Campo>
      </Linha>
      <Campo rotulo="Descrição" htmlFor="ml-des" obrigatorio>
        <Input
          id="ml-des"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          placeholder='Ex: Lixadeira angular 4.1/2"'
        />
      </Campo>
      <Campo rotulo="Status inicial">
        <Select
          value={status}
          onValueChange={(v) => setStatus((v ?? "DISPONIVEL") as StatusMaquina)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="DISPONIVEL">Disponível</SelectItem>
            <SelectItem value="EM_OPERACAO">Em operação</SelectItem>
            <SelectItem value="EM_MANUTENCAO">Em manutenção</SelectItem>
            <SelectItem value="INATIVA">Inativa</SelectItem>
          </SelectContent>
        </Select>
      </Campo>
    </EntityFormDialog>
  );
}
