"use client";

import { useEffect, useState } from "react";
import { Building2, RefreshCw, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  const [tentando, setTentando] = useState(false);

  useEffect(() => {
    const reconectar = () => {
      if (typeof window !== "undefined") {
        window.location.replace("/");
      }
    };
    window.addEventListener("online", reconectar);
    return () => window.removeEventListener("online", reconectar);
  }, []);

  function tentar() {
    setTentando(true);
    window.location.reload();
  }

  return (
    <div className="min-h-svh flex flex-col items-center justify-center px-6 py-12 bg-background text-foreground">
      <div className="flex items-center gap-2.5 mb-8">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Building2 className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold">Câmara</div>
          <div className="text-[11px] text-muted-foreground uppercase tracking-wider">
            ERP Integrado
          </div>
        </div>
      </div>

      <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-6">
        <WifiOff className="h-8 w-8 text-muted-foreground" />
      </div>

      <h1 className="text-xl font-semibold mb-2 text-center">
        Você está sem conexão
      </h1>
      <p className="text-sm text-muted-foreground text-center max-w-sm mb-8 leading-relaxed">
        Algumas telas já visitadas continuam disponíveis. Para enviar dados
        (checklist, horímetro, NF) você precisa reconectar.
      </p>

      <div className="flex flex-col gap-2 w-full max-w-xs">
        <Button onClick={tentar} disabled={tentando} className="w-full">
          <RefreshCw className={tentando ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
          Tentar novamente
        </Button>
        <Button variant="outline" asChild className="w-full">
          <a href="/">Voltar para o início</a>
        </Button>
      </div>

      <div className="mt-10 text-[11px] text-muted-foreground text-center max-w-sm">
        Dica: dados de formulários em andamento são preservados no seu
        dispositivo e enviados automaticamente quando a conexão voltar.
      </div>
    </div>
  );
}
