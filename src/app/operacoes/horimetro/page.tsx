"use client";

import { useState } from "react";
import { Camera, Check, Gauge } from "lucide-react";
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
import { cn } from "@/lib/utils";
import {
  PageContainer,
  PageHeader,
} from "@/interface/layout/page-header";
import { maquinasPesadas } from "@/infrastructure/mock-data/maquinas";
import { formatNumero } from "@/shared/format";

export default function HorimetroPage() {
  const [maquinaId, setMaquinaId] = useState("");
  const [valor, setValor] = useState("");
  const [foto, setFoto] = useState(false);

  const maquina = maquinasPesadas.find((m) => m.id === maquinaId);

  function registrar() {
    if (!maquinaId || !valor || !foto) {
      toast.error("Preencha máquina, horímetro e tire a foto.");
      return;
    }
    toast.success(`Horímetro de ${maquina?.codigo} registrado: ${valor}h`);
    setValor("");
    setFoto(false);
  }

  return (
    <PageContainer>
      <PageHeader
        titulo="Registrar horímetro"
        descricao="Leitura avulsa do horímetro de uma máquina pesada (fora do fluxo de iniciar/encerrar serviço)."
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Gauge className="h-4 w-4" />
            Nova leitura
          </CardTitle>
          <CardDescription>
            Use para correções, leituras de manutenção ou registros pontuais.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="maq">Máquina</Label>
            <Select value={maquinaId} onValueChange={(v) => setMaquinaId(v ?? "")}>
              <SelectTrigger id="maq">
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {maquinasPesadas.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.codigo} — {m.modelo}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {maquina && (
              <p className="text-xs text-muted-foreground">
                Última leitura registrada:{" "}
                <strong className="tabular-nums">
                  {formatNumero(maquina.horimetroAtual)}h
                </strong>
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="valor">Valor lido (h)</Label>
            <Input
              id="valor"
              inputMode="decimal"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              className="text-xl h-14 font-mono tabular-nums"
              placeholder="0.0"
            />
          </div>

          <div className="space-y-2">
            <Label>Foto do horímetro</Label>
            <button
              type="button"
              onClick={() => setFoto(true)}
              className={cn(
                "w-full h-32 rounded-md border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-colors",
                foto
                  ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300"
                  : "border-border hover:border-primary hover:bg-muted/40 text-muted-foreground",
              )}
            >
              {foto ? (
                <>
                  <Check className="h-7 w-7" />
                  <span className="text-sm font-medium">Foto registrada</span>
                </>
              ) : (
                <>
                  <Camera className="h-7 w-7" />
                  <span className="text-sm font-medium">Tirar foto</span>
                </>
              )}
            </button>
          </div>

          <Button onClick={registrar} size="lg" className="w-full">
            <Check className="h-5 w-5" />
            Registrar leitura
          </Button>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
