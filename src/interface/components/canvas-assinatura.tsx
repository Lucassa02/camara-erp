"use client";

import { useEffect, useRef, useState } from "react";
import SignaturePad from "signature_pad";
import { Eraser } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CanvasAssinaturaProps {
  altura?: number;
  onChange?: (dataUrl: string | null) => void;
}

export function CanvasAssinatura({ altura = 220, onChange }: CanvasAssinaturaProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const padRef = useRef<SignaturePad | null>(null);
  const [vazio, setVazio] = useState(true);

  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    canvas.width = canvas.offsetWidth * ratio;
    canvas.height = altura * ratio;
    const ctx = canvas.getContext("2d");
    ctx?.scale(ratio, ratio);

    const cor = getComputedStyle(document.documentElement)
      .getPropertyValue("--foreground")
      .trim();

    const pad = new SignaturePad(canvas, {
      backgroundColor: "rgba(0,0,0,0)",
      penColor: cor || "#1a1a1a",
      minWidth: 1.2,
      maxWidth: 2.8,
    });
    padRef.current = pad;

    const handleEnd = () => {
      const isEmpty = pad.isEmpty();
      setVazio(isEmpty);
      onChange?.(isEmpty ? null : pad.toDataURL("image/png"));
    };
    pad.addEventListener("endStroke", handleEnd);
    return () => {
      pad.removeEventListener("endStroke", handleEnd);
      pad.off();
    };
  }, [altura, onChange]);

  function limpar() {
    padRef.current?.clear();
    setVazio(true);
    onChange?.(null);
  }

  return (
    <div className="space-y-2">
      <div
        className={cn(
          "relative rounded-md border-2 bg-card transition-colors overflow-hidden",
          vazio ? "border-dashed border-border" : "border-primary",
        )}
        style={{ height: altura }}
      >
        <canvas ref={canvasRef} className="w-full h-full touch-none" />
        {vazio && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-sm text-muted-foreground italic">
              Assine aqui
            </span>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          {vazio ? "Aguardando assinatura..." : "Assinatura capturada"}
        </span>
        <Button variant="ghost" size="sm" onClick={limpar}>
          <Eraser className="h-4 w-4" />
          Limpar
        </Button>
      </div>
    </div>
  );
}
