"use client";

import { useState } from "react";
import { AlertTriangle, Plus, Truck, Wrench } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  PageContainer,
  PageHeader,
} from "@/interface/layout/page-header";
import { StatusMaquinaBadge } from "@/interface/components/status-badge";
import {
  Campo,
  EntityFormDialog,
  Linha,
} from "@/interface/components/entity-form";
import {
  horasParaProximaManutencao,
  maquinasLeves,
  maquinasPesadas,
  percentualDoIntervalo,
  ROTULOS_TIPO_MAQUINA,
} from "@/infrastructure/mock-data/maquinas";
import type { TipoMaquinaPesada } from "@/domain/maquina/types";
import { formatData, formatMoeda, formatNumero } from "@/shared/format";
import { cn } from "@/lib/utils";

export default function MaquinasPage() {
  const [novoOpen, setNovoOpen] = useState(false);
  const [tipoCadastro, setTipoCadastro] = useState<"pesada" | "leve">("pesada");

  return (
    <PageContainer>
      <PageHeader
        titulo="Frota"
        descricao="Máquinas pesadas e equipamentos leves da Câmara."
        acoes={
          <Button onClick={() => setNovoOpen(true)}>
            <Plus className="h-4 w-4" />
            Nova máquina
          </Button>
        }
      />

      <h2 className="text-base font-semibold mb-3 mt-2 flex items-center gap-2">
        <Truck className="h-4 w-4" />
        Máquinas pesadas
        <span className="text-sm font-normal text-muted-foreground">
          ({maquinasPesadas.length})
        </span>
      </h2>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3 mb-8">
        {maquinasPesadas.map((m) => {
          const pct = percentualDoIntervalo(m);
          const restantes = horasParaProximaManutencao(m);
          const corBarra =
            pct >= 100 ? "bg-rose-500" : pct >= 85 ? "bg-amber-500" : "bg-emerald-500";
          const atrasada = pct >= 100;
          return (
            <Card key={m.id} className="overflow-hidden">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="text-xs text-muted-foreground font-mono">
                        {m.codigo}
                      </div>
                      <Badge variant="outline" className="text-[10px]">
                        {ROTULOS_TIPO_MAQUINA[m.tipo]}
                      </Badge>
                    </div>
                    <div className="font-semibold text-sm mt-0.5">{m.modelo}</div>
                    <div className="text-xs text-muted-foreground">
                      {m.fabricante} · {m.ano} ·{" "}
                      <span className="font-mono">{m.placa}</span>
                    </div>
                  </div>
                  <StatusMaquinaBadge status={m.status} />
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs pt-1">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      Horímetro
                    </div>
                    <div className="font-medium tabular-nums">
                      {formatNumero(m.horimetroAtual)}h
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      Valor/hora
                    </div>
                    <div className="font-medium tabular-nums">
                      {formatMoeda(m.valorHora)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      Última manut.
                    </div>
                    <div className="font-medium">
                      {m.ultimaManutencao ? formatData(m.ultimaManutencao) : "—"}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-muted-foreground inline-flex items-center gap-1">
                      <Wrench className="h-3 w-3" />
                      Próxima manutenção
                    </span>
                    {atrasada ? (
                      <Badge className="bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200 text-[10px]">
                        <AlertTriangle className="h-2.5 w-2.5" />
                        Atrasada
                      </Badge>
                    ) : (
                      <span className="tabular-nums font-medium">
                        em {formatNumero(restantes)}h
                      </span>
                    )}
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className={cn("h-full transition-all", corBarra)}
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-1 tabular-nums">
                    {formatNumero(m.horimetroAtual - m.horasUltimaManutencao)}h /{" "}
                    {m.intervaloManutencaoHoras}h do intervalo
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <h2 className="text-base font-semibold mb-3 flex items-center gap-2">
        <Wrench className="h-4 w-4" />
        Máquinas leves
        <span className="text-sm font-normal text-muted-foreground">
          ({maquinasLeves.length})
        </span>
      </h2>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {maquinasLeves.map((m) => (
          <Card key={m.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs text-muted-foreground font-mono">
                    {m.codigo}
                  </div>
                  <div className="font-medium text-sm leading-tight mt-0.5">
                    {m.descricao}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-1">
                    {m.categoria}
                  </div>
                </div>
                <StatusMaquinaBadge status={m.status} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <DialogNovaMaquina
        open={novoOpen}
        tipo={tipoCadastro}
        onTipoChange={setTipoCadastro}
        onClose={() => setNovoOpen(false)}
      />
    </PageContainer>
  );
}

function DialogNovaMaquina({
  open,
  tipo,
  onTipoChange,
  onClose,
}: {
  open: boolean;
  tipo: "pesada" | "leve";
  onTipoChange: (t: "pesada" | "leve") => void;
  onClose: () => void;
}) {
  // pesada
  const [codigo, setCodigo] = useState("");
  const [modelo, setModelo] = useState("");
  const [fabricante, setFabricante] = useState("");
  const [ano, setAno] = useState(String(new Date().getFullYear()));
  const [tipoMaq, setTipoMaq] = useState<TipoMaquinaPesada>("ESCAVADEIRA");
  const [placa, setPlaca] = useState("");
  const [chassi, setChassi] = useState("");
  const [horimetro, setHorimetro] = useState("");
  const [valorHora, setValorHora] = useState("");
  const [intervalo, setIntervalo] = useState("250");
  // leve
  const [descLeve, setDescLeve] = useState("");
  const [catLeve, setCatLeve] = useState("");

  function reset() {
    setCodigo("");
    setModelo("");
    setFabricante("");
    setAno(String(new Date().getFullYear()));
    setTipoMaq("ESCAVADEIRA");
    setPlaca("");
    setChassi("");
    setHorimetro("");
    setValorHora("");
    setIntervalo("250");
    setDescLeve("");
    setCatLeve("");
  }

  function salvar() {
    if (tipo === "pesada") {
      if (!codigo || !modelo || !fabricante || !placa || !valorHora) {
        toast.error("Preencha código, modelo, fabricante, placa e valor/hora.");
        return;
      }
      toast.success(`Máquina ${codigo} (${modelo}) cadastrada.`);
    } else {
      if (!codigo || !descLeve || !catLeve) {
        toast.error("Preencha código, descrição e categoria.");
        return;
      }
      toast.success(`Equipamento ${codigo} cadastrado.`);
    }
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
      titulo="Cadastrar máquina"
      descricao="Selecione o tipo de equipamento e preencha os dados."
      icone={<Truck className="h-5 w-5" />}
      size="lg"
      textoSalvar="Cadastrar máquina"
    >
      <Tabs
        value={tipo}
        onValueChange={(v) => onTipoChange(v as "pesada" | "leve")}
      >
        <TabsList className="w-full grid grid-cols-2">
          <TabsTrigger value="pesada">Máquina pesada</TabsTrigger>
          <TabsTrigger value="leve">Máquina leve / equipamento</TabsTrigger>
        </TabsList>
      </Tabs>

      {tipo === "pesada" ? (
        <>
          <Linha cols={2}>
            <Campo rotulo="Código" htmlFor="cod" obrigatorio>
              <Input
                id="cod"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                placeholder="Ex: ESC-003"
              />
            </Campo>
            <Campo rotulo="Tipo" obrigatorio>
              <Select
                value={tipoMaq}
                onValueChange={(v) =>
                  setTipoMaq((v ?? "ESCAVADEIRA") as TipoMaquinaPesada)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(ROTULOS_TIPO_MAQUINA).map(([k, v]) => (
                    <SelectItem key={k} value={k}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Campo>
          </Linha>
          <Linha cols={2}>
            <Campo rotulo="Fabricante" htmlFor="fab" obrigatorio>
              <Input
                id="fab"
                value={fabricante}
                onChange={(e) => setFabricante(e.target.value)}
                placeholder="Ex: Caterpillar"
              />
            </Campo>
            <Campo rotulo="Modelo" htmlFor="mod" obrigatorio>
              <Input
                id="mod"
                value={modelo}
                onChange={(e) => setModelo(e.target.value)}
                placeholder="Ex: 320D"
              />
            </Campo>
          </Linha>
          <Linha cols={3}>
            <Campo rotulo="Ano" htmlFor="ano">
              <Input
                id="ano"
                type="number"
                value={ano}
                onChange={(e) => setAno(e.target.value)}
              />
            </Campo>
            <Campo rotulo="Placa" htmlFor="pla" obrigatorio>
              <Input
                id="pla"
                value={placa}
                onChange={(e) => setPlaca(e.target.value)}
                placeholder="ABC-1A23"
              />
            </Campo>
            <Campo rotulo="Chassi" htmlFor="cha">
              <Input
                id="cha"
                value={chassi}
                onChange={(e) => setChassi(e.target.value)}
                placeholder="Opcional"
              />
            </Campo>
          </Linha>
          <Linha cols={3}>
            <Campo rotulo="Horímetro atual (h)" htmlFor="hor">
              <Input
                id="hor"
                type="number"
                inputMode="decimal"
                value={horimetro}
                onChange={(e) => setHorimetro(e.target.value)}
                placeholder="0"
              />
            </Campo>
            <Campo rotulo="Valor/hora (R$)" htmlFor="vh" obrigatorio>
              <Input
                id="vh"
                type="number"
                inputMode="decimal"
                value={valorHora}
                onChange={(e) => setValorHora(e.target.value)}
                placeholder="180,00"
              />
            </Campo>
            <Campo
              rotulo="Intervalo manut. (h)"
              htmlFor="im"
              ajuda="Padrão: 250h"
            >
              <Input
                id="im"
                type="number"
                value={intervalo}
                onChange={(e) => setIntervalo(e.target.value)}
              />
            </Campo>
          </Linha>
        </>
      ) : (
        <>
          <Linha cols={2}>
            <Campo rotulo="Código" htmlFor="cod2" obrigatorio>
              <Input
                id="cod2"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                placeholder="Ex: LIX-003"
              />
            </Campo>
            <Campo rotulo="Categoria" htmlFor="cat" obrigatorio>
              <Input
                id="cat"
                value={catLeve}
                onChange={(e) => setCatLeve(e.target.value)}
                placeholder="Ex: Lixadeira"
              />
            </Campo>
          </Linha>
          <Campo rotulo="Descrição" htmlFor="des" obrigatorio>
            <Input
              id="des"
              value={descLeve}
              onChange={(e) => setDescLeve(e.target.value)}
              placeholder='Ex: Lixadeira angular 4.1/2"'
            />
          </Campo>
        </>
      )}
    </EntityFormDialog>
  );
}
