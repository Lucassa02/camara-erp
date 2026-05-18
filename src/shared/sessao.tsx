"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Perfil } from "@/domain/shared/types";
import type { Usuario } from "@/domain/usuario/types";
import { usuarios } from "@/infrastructure/mock-data/usuarios";

interface SessaoContextValue {
  usuario: Usuario | null;
  sessaoCarregada: boolean;
  login: (usuarioId: string) => void;
  logout: () => void;
  trocarPerfil: (perfil: Perfil) => void;
}

const SessaoContext = createContext<SessaoContextValue | null>(null);
const STORAGE_KEY = "camara.session.userId";

export function SessaoProvider({ children }: { children: React.ReactNode }) {
  const [usuarioId, setUsuarioId] = useState<string | null>(null);
  const [sessaoCarregada, setSessaoCarregada] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && usuarios.some((u) => u.id === saved)) {
        setUsuarioId(saved);
      }
    } catch {
      // localStorage indisponível (modo privado iOS)
    } finally {
      setSessaoCarregada(true);
    }
  }, []);

  const usuario = useMemo(
    () => usuarios.find((u) => u.id === usuarioId) ?? null,
    [usuarioId],
  );

  const login = useCallback((id: string) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch {
      /* ignore */
    }
    setUsuarioId(id);
  }, []);

  const logout = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setUsuarioId(null);
  }, []);

  const trocarPerfil = useCallback((perfil: Perfil) => {
    const proximo = usuarios.find((u) => u.perfil === perfil && u.ativo);
    if (proximo) {
      try {
        window.localStorage.setItem(STORAGE_KEY, proximo.id);
      } catch {
        /* ignore */
      }
      setUsuarioId(proximo.id);
    }
  }, []);

  const value = useMemo<SessaoContextValue>(
    () => ({
      usuario,
      sessaoCarregada,
      login,
      logout,
      trocarPerfil,
    }),
    [usuario, sessaoCarregada, login, logout, trocarPerfil],
  );

  return <SessaoContext.Provider value={value}>{children}</SessaoContext.Provider>;
}

export function useSessao(): SessaoContextValue {
  const ctx = useContext(SessaoContext);
  if (!ctx) {
    throw new Error("useSessao deve ser usado dentro de SessaoProvider");
  }
  return ctx;
}
