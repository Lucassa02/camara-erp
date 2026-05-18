"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSessao } from "@/shared/sessao";
import { rotaInicialPorPerfil } from "@/interface/navigation/rotas";

export default function HomePage() {
  const router = useRouter();
  const { usuario, sessaoCarregada } = useSessao();

  useEffect(() => {
    if (!sessaoCarregada) return;
    if (usuario) {
      router.replace(rotaInicialPorPerfil(usuario.perfil));
    } else {
      router.replace("/login");
    }
  }, [usuario, sessaoCarregada, router]);

  return (
    <div className="flex min-h-svh items-center justify-center">
      <div className="text-sm text-muted-foreground">Carregando…</div>
    </div>
  );
}
