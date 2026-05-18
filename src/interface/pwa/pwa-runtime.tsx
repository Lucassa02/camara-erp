"use client";

import { useEffect, useState } from "react";
import { Download, Smartphone, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "camara.pwa.install-dismissed-at";
const DISMISS_TTL_DAYS = 14;

export function PWARuntime() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [visivel, setVisivel] = useState(false);
  const [instalado, setInstalado] = useState(false);

  // Registro do SW
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV !== "production") return;

    const onLoad = () => {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .catch((err) => console.warn("[PWA] SW registration failed", err));
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    return () => window.removeEventListener("load", onLoad);
  }, []);

  // Detecta se já está instalado (standalone)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mm = window.matchMedia("(display-mode: standalone)");
    const update = () => setInstalado(mm.matches);
    update();
    mm.addEventListener?.("change", update);
    return () => mm.removeEventListener?.("change", update);
  }, []);

  // Captura beforeinstallprompt
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);

      const dismissedAt = Number(
        window.localStorage.getItem(DISMISS_KEY) ?? "0",
      );
      const expirou =
        Date.now() - dismissedAt > DISMISS_TTL_DAYS * 24 * 3600 * 1000;
      if (!dismissedAt || expirou) setVisivel(true);
    };
    window.addEventListener("beforeinstallprompt", handler);

    const onInstalled = () => {
      setInstalado(true);
      setVisivel(false);
      toast.success("App instalado! Acesse pelo ícone na sua tela inicial.");
    };
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  // Online/offline toasts
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onOnline = () => toast.success("Conexão restaurada");
    const onOffline = () =>
      toast.warning("Você está offline", {
        description: "Algumas ações ficarão indisponíveis até reconectar.",
      });
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  async function instalar() {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    if (outcome === "accepted") {
      setVisivel(false);
    } else {
      adiar();
    }
    setDeferred(null);
  }

  function adiar() {
    window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setVisivel(false);
  }

  if (!visivel || instalado || !deferred) return null;

  return (
    <div className="fixed inset-x-3 bottom-3 z-[60] md:bottom-5 md:left-auto md:right-5 md:w-96">
      <div className="relative rounded-lg border bg-card shadow-lg p-4 flex items-start gap-3 animate-in slide-in-from-bottom-4 duration-300">
        <div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <Smartphone className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold leading-tight">
            Instalar Câmara ERP
          </div>
          <div className="text-xs text-muted-foreground mt-1 leading-snug">
            Tenha o app na tela inicial. Funciona offline e abre direto no
            fluxo de iniciar serviço.
          </div>
          <div className="flex items-center gap-2 mt-3">
            <Button size="sm" onClick={instalar}>
              <Download className="h-4 w-4" />
              Instalar
            </Button>
            <Button size="sm" variant="ghost" onClick={adiar}>
              Agora não
            </Button>
          </div>
        </div>
        <button
          type="button"
          onClick={adiar}
          className="shrink-0 text-muted-foreground hover:text-foreground p-1 -m-1 rounded"
          aria-label="Fechar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
