"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "./sidebar";
import { MobileSidebar } from "./mobile-sidebar";
import { Header } from "./header";
import { useSessao } from "@/shared/sessao";

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { usuario, sessaoCarregada } = useSessao();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (sessaoCarregada && !usuario) {
      router.replace("/login");
    }
  }, [sessaoCarregada, usuario, router]);

  if (!sessaoCarregada || !usuario) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <div className="text-sm text-muted-foreground">Carregando…</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-svh overflow-x-hidden">
      <Sidebar />
      <MobileSidebar open={menuOpen} onOpenChange={setMenuOpen} />
      <div className="flex flex-1 flex-col min-w-0">
        <Header onAbrirMenu={() => setMenuOpen(true)} />
        <main className="flex-1 overflow-y-auto overflow-x-hidden bg-muted/30">
          {children}
        </main>
      </div>
    </div>
  );
}
