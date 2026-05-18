"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Filter, PackageSearch, Plus, Search, Upload } from "lucide-react";
import { toast } from "sonner";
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
import { Badge } from "@/components/ui/badge";
import {
  PageContainer,
  PageHeader,
} from "@/interface/layout/page-header";
import {
  Campo,
  EntityFormDialog,
  Linha,
} from "@/interface/components/entity-form";
import { pecas } from "@/infrastructure/mock-data/pecas";
import type { UnidadeMedida } from "@/domain/peca/types";
import { formatMoeda, formatNumero } from "@/shared/format";

const UNIDADES: { value: UnidadeMedida; label: string }[] = [
  { value: "UN", label: "UN — Unidade" },
  { value: "M", label: "M — Metro" },
  { value: "M2", label: "M² — Metro quadrado" },
  { value: "L", label: "L — Litro" },
  { value: "KG", label: "KG — Quilograma" },
  { value: "CX", label: "CX — Caixa" },
];

const CATEGORIAS_PECA = [
  "Filtros",
  "Lubrificantes",
  "Hidráulica",
  "Implementos",
  "Consumíveis",
  "EPI",
  "Transmissão",
  "Rolamentos",
  "Outro",
];

export default function PecasPage() {
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState<string>("TODAS");
  const [novoOpen, setNovoOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  const categorias = Array.from(new Set(pecas.map((p) => p.categoria))).sort();

  const lista = useMemo(() => {
    return pecas.filter((p) => {
      if (categoria !== "TODAS" && p.categoria !== categoria) return false;
      if (!busca) return true;
      const q = busca.toLowerCase();
      return (
        p.codigo.toLowerCase().includes(q) ||
        p.descricao.toLowerCase().includes(q) ||
        p.categoria.toLowerCase().includes(q)
      );
    });
  }, [busca, categoria]);

  return (
    <PageContainer>
      <PageHeader
        titulo="Peças"
        descricao="Catálogo de itens consumíveis e de manutenção."
        acoes={
          <>
            <Button variant="outline" onClick={() => setImportOpen(true)}>
              <Upload className="h-4 w-4" />
              Importar CSV
            </Button>
            <Button onClick={() => setNovoOpen(true)}>
              <Plus className="h-4 w-4" />
              Nova peça
            </Button>
          </>
        }
      />

      <Card className="mb-4">
        <CardContent className="p-4 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por código, descrição ou categoria..."
              className="pl-9"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
          <Select value={categoria} onValueChange={(v) => setCategoria(v ?? "TODAS")}>
            <SelectTrigger className="w-[200px]">
              <Filter className="h-4 w-4" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="TODAS">Todas as categorias</SelectItem>
              {categorias.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Localização</TableHead>
                <TableHead className="text-right">Estoque</TableHead>
                <TableHead className="text-right">Mínimo</TableHead>
                <TableHead className="text-right">Custo unit.</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lista.map((p) => {
                const baixo = p.estoque < p.estoqueMinimo;
                return (
                  <TableRow key={p.id} className={baixo ? "bg-amber-50/40 dark:bg-amber-950/10" : ""}>
                    <TableCell className="font-mono text-xs">{p.codigo}</TableCell>
                    <TableCell className="text-sm">{p.descricao}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px]">
                        {p.categoria}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground font-mono">
                      {p.localizacao ?? "—"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums font-medium">
                      <div className="inline-flex items-center gap-1.5">
                        {baixo && (
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                        )}
                        {formatNumero(p.estoque)} {p.unidade}
                      </div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-xs text-muted-foreground">
                      {formatNumero(p.estoqueMinimo)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatMoeda(p.custoUnitario)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums font-semibold">
                      {formatMoeda(p.custoUnitario * p.estoque)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <DialogNovaPeca open={novoOpen} onClose={() => setNovoOpen(false)} />
      <DialogImportarCSV open={importOpen} onClose={() => setImportOpen(false)} />
    </PageContainer>
  );
}

function DialogNovaPeca({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [codigo, setCodigo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [categoria, setCategoria] = useState<string>("Filtros");
  const [unidade, setUnidade] = useState<UnidadeMedida>("UN");
  const [custo, setCusto] = useState("");
  const [estoque, setEstoque] = useState("");
  const [minimo, setMinimo] = useState("");
  const [local, setLocal] = useState("");

  function reset() {
    setCodigo("");
    setDescricao("");
    setCategoria("Filtros");
    setUnidade("UN");
    setCusto("");
    setEstoque("");
    setMinimo("");
    setLocal("");
  }

  function salvar() {
    if (!codigo || !descricao || !custo) {
      toast.error("Preencha código, descrição e custo unitário.");
      return;
    }
    toast.success(`Peça ${codigo} cadastrada no estoque.`);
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
      titulo="Cadastrar peça"
      descricao="Item de estoque do almoxarifado."
      icone={<PackageSearch className="h-5 w-5" />}
      size="lg"
      textoSalvar="Cadastrar peça"
    >
      <Linha cols={2}>
        <Campo rotulo="Código" htmlFor="pc-cod" obrigatorio>
          <Input
            id="pc-cod"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="Ex: FIL-OL-330"
          />
        </Campo>
        <Campo rotulo="Categoria" obrigatorio>
          <Select
            value={categoria}
            onValueChange={(v) => setCategoria(v ?? "Filtros")}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIAS_PECA.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Campo>
      </Linha>
      <Campo rotulo="Descrição" htmlFor="pc-des" obrigatorio>
        <Input
          id="pc-des"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          placeholder="Ex: Filtro de óleo CAT 330D"
        />
      </Campo>
      <Linha cols={3}>
        <Campo rotulo="Unidade" obrigatorio>
          <Select
            value={unidade}
            onValueChange={(v) => setUnidade((v ?? "UN") as UnidadeMedida)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {UNIDADES.map((u) => (
                <SelectItem key={u.value} value={u.value}>
                  {u.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Campo>
        <Campo rotulo="Custo unit. (R$)" htmlFor="pc-cu" obrigatorio>
          <Input
            id="pc-cu"
            type="number"
            inputMode="decimal"
            value={custo}
            onChange={(e) => setCusto(e.target.value)}
            placeholder="0,00"
          />
        </Campo>
        <Campo rotulo="Localização" htmlFor="pc-loc">
          <Input
            id="pc-loc"
            value={local}
            onChange={(e) => setLocal(e.target.value)}
            placeholder="A-12-3"
          />
        </Campo>
      </Linha>
      <Linha cols={2}>
        <Campo rotulo="Estoque inicial" htmlFor="pc-est">
          <Input
            id="pc-est"
            type="number"
            inputMode="decimal"
            value={estoque}
            onChange={(e) => setEstoque(e.target.value)}
            placeholder="0"
          />
        </Campo>
        <Campo
          rotulo="Estoque mínimo"
          htmlFor="pc-min"
          ajuda="Alerta quando atingir este nível"
        >
          <Input
            id="pc-min"
            type="number"
            inputMode="decimal"
            value={minimo}
            onChange={(e) => setMinimo(e.target.value)}
            placeholder="0"
          />
        </Campo>
      </Linha>
    </EntityFormDialog>
  );
}

function DialogImportarCSV({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [arquivo, setArquivo] = useState<File | null>(null);

  function importar() {
    if (!arquivo) {
      toast.error("Selecione um arquivo CSV.");
      return;
    }
    toast.success(`Importação iniciada: ${arquivo.name}`);
    setArquivo(null);
    onClose();
  }

  return (
    <EntityFormDialog
      open={open}
      onClose={() => {
        setArquivo(null);
        onClose();
      }}
      onSubmit={importar}
      titulo="Importar peças via CSV"
      descricao="Carregue um arquivo CSV com as colunas: código, descrição, categoria, unidade, custo, estoque, mínimo, localização."
      icone={<Upload className="h-5 w-5" />}
      textoSalvar="Importar"
    >
      <Campo rotulo="Arquivo CSV" obrigatorio>
        <label
          htmlFor="csv-file"
          className="w-full h-28 rounded-md border-2 border-dashed border-border hover:border-primary hover:bg-muted/40 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors"
        >
          <Upload className="h-6 w-6 text-muted-foreground" />
          <span className="text-sm font-medium">
            {arquivo ? arquivo.name : "Clique para selecionar"}
          </span>
          <span className="text-[11px] text-muted-foreground">
            Máx. 5 MB · UTF-8
          </span>
        </label>
        <input
          id="csv-file"
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(e) => setArquivo(e.target.files?.[0] ?? null)}
        />
      </Campo>
      <div className="rounded-md bg-muted/40 p-3 text-xs text-muted-foreground">
        <strong className="text-foreground">Dica:</strong> baixe o template em{" "}
        <a className="text-primary hover:underline" href="#">
          /docs/template-pecas.csv
        </a>{" "}
        para garantir o formato correto.
      </div>
    </EntityFormDialog>
  );
}
