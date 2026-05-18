import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Câmara ERP",
    short_name: "Câmara",
    description:
      "Gestão integrada de projetos, almoxarifado e máquinas pesadas da Câmara.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0f1729",
    theme_color: "#0f1729",
    lang: "pt-BR",
    dir: "ltr",
    categories: ["business", "productivity"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Iniciar serviço",
        short_name: "Iniciar",
        description: "Abrir wizard de início de operação em campo",
        url: "/operacoes/iniciar-servico",
        icons: [{ src: "/icons/shortcut-play.png", sizes: "96x96" }],
      },
      {
        name: "Checklist pré-uso",
        short_name: "Checklist",
        description: "Registrar verificação obrigatória da máquina",
        url: "/operacoes/checklist",
        icons: [{ src: "/icons/shortcut-check.png", sizes: "96x96" }],
      },
      {
        name: "Lançar NF",
        short_name: "NF",
        description: "Lançar nota fiscal vinculada ao projeto",
        url: "/operacoes/notas-fiscais",
        icons: [{ src: "/icons/shortcut-nf.png", sizes: "96x96" }],
      },
    ],
  };
}
