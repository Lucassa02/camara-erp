"use client";

import { useState } from "react";
import { Check, PenLine, RotateCcw, User } from "lucide-react";
import { toast } from "sonner";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CanvasAssinatura } from "@/interface/components/canvas-assinatura";
import {
  PageContainer,
  PageHeader,
} from "@/interface/layout/page-header";
import { projetos } from "@/infrastructure/mock-data/projetos";

export default function AssinaturaPage() {
  const [projetoId, setProjetoId] = useState<string>("");
  const [tipo, setTipo] = useState<"INICIO" | "FIM" | "ATESTE">("INICIO");
  const [representante, setRepresentante] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [assinatura, setAssinatura] = useState<string | null>(null);

  const ativos = projetos.filter((p) => p.status === "EM_ANDAMENTO");

  function salvar() {
    if (!projetoId || !representante || !assinatura) {
      toast.error("Preencha projeto, nome do representante e capture a assinatura.");
      return;
    }
    toast.success("Assinatura registrada com sucesso!");
    setRepresentante("");
    setObservacoes("");
    setAssinatura(null);
  }

  return (
    <PageContainer>
      <PageHeader
        titulo="Captura de assinatura"
        descricao="Registre autorizações, atestes e finalizações assinadas pelo cliente."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <PenLine className="h-4 w-4" />
              Assinatura do representante
            </CardTitle>
            <CardDescription>
              O representante deve assinar com o dedo ou stylus diretamente na tela.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CanvasAssinatura altura={260} onChange={setAssinatura} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Dados do registro</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="projeto">Projeto</Label>
              <Select value={projetoId} onValueChange={(v) => setProjetoId(v ?? "")}>
                <SelectTrigger id="projeto">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {ativos.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.codigo} — {p.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tipo">Tipo</Label>
              <Select
                value={tipo}
                onValueChange={(v) => setTipo(v as typeof tipo)}
              >
                <SelectTrigger id="tipo">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="INICIO">Autorização de início</SelectItem>
                  <SelectItem value="FIM">Encerramento de serviço</SelectItem>
                  <SelectItem value="ATESTE">Ateste / boletim de medição</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="rep">
                <User className="h-4 w-4 inline mr-1" />
                Representante do cliente
              </Label>
              <Input
                id="rep"
                placeholder="Nome completo"
                value={representante}
                onChange={(e) => setRepresentante(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="obs">Observações</Label>
              <Textarea
                id="obs"
                rows={3}
                placeholder="Opcional"
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  setRepresentante("");
                  setObservacoes("");
                  setAssinatura(null);
                }}
              >
                <RotateCcw className="h-4 w-4" />
                Recomeçar
              </Button>
              <Button onClick={salvar} className="flex-1">
                <Check className="h-4 w-4" />
                Salvar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
