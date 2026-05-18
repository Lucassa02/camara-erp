import type { Perfil } from "@/domain/shared/types";

export function rotuloPerfil(p: Perfil): string {
  switch (p) {
    case "ADMIN":
      return "Administrador";
    case "ALMOXARIFE":
      return "Almoxarife";
    case "OPERARIO":
      return "Operário";
  }
}
