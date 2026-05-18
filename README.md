# Câmara ERP — Frontend

Sistema integrado de gestão da Câmara em três áreas:

- **Admin** — projetos com custos consolidados, KPIs financeiros, frota, clientes, usuários, relatórios
- **Almoxarifado** — peças, requisições, movimentações, máquinas leves
- **Operações** — wizard de início de serviço (com checklist pré-uso obrigatório), captura de horímetro com foto, assinatura do cliente, lançamento de NF, histórico

Esta fase do projeto é **frontend mockado** para validação visual com o cliente. Backend, persistência real e autenticação ficam para fases seguintes.

## Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Linguagem | TypeScript estrito |
| Estilo | Tailwind CSS v4 |
| Componentes | shadcn/ui (base-ui) + lucide-react |
| Formulários | React Hook Form + Zod |
| Gráficos | Recharts |
| Assinatura | signature_pad |
| PWA | manifest + service worker próprio (network-first c/ fallback offline) |

## Como rodar

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start   # validar PWA / SW (SW só roda em produção)
```

## Logins de demonstração

A tela `/login` tem 4 botões de acesso rápido (não há senha real):

| Perfil | Quem |
|---|---|
| Administrador | Roberto Câmara |
| Almoxarife | Maria Almeida |
| Operário | José da Silva |
| Operário | Antônio Pereira |

## Estrutura

Aderente à [diretriz de engenharia](../diretrix.md) §5, adaptada ao Next.js:

```
src/
├── app/                  # rotas (interface layer)
├── domain/               # entidades e tipos, sem dependência de framework
├── application/          # casos de uso (placeholder p/ fase 2)
├── infrastructure/
│   ├── mock-data/        # fixtures
│   └── api/              # cliente HTTP stub (fase 2)
├── interface/
│   ├── components/       # componentes UI puros (StatCard, StatusBadge, etc.)
│   ├── layout/           # AppShell, Sidebar, Header, AreaSwitcher
│   ├── pwa/              # runtime PWA (SW register, install prompt)
│   └── navigation/       # configuração de rotas/menu por perfil
├── shared/               # utils (format, sessao, notificacoes, perfil)
└── components/ui/        # primitives shadcn (Button, Card, Dialog, etc.)
```

## PWA

- **Manifest** gerado via `app/manifest.ts` (Next.js metadata API)
- **Service Worker** em `public/sw.js`:
  - HTML: network-first com fallback para `/offline`
  - Estáticos (`/_next/static/`, `/icons/`, fontes): stale-while-revalidate
  - APIs: network-only (não cacheia escrita)
- **Ícones** gerados programaticamente: `node scripts/gen-icons.mjs` (requer `sharp`, já instalado)
- **Shortcuts** Android (long-press no ícone): Iniciar serviço, Checklist, Lançar NF
- **Install prompt** customizado captura `beforeinstallprompt` e persiste "adiar" por 14 dias

Em desenvolvimento o SW **não** registra (intencional, evita interferir no HMR). Para testar PWA, rode `npm run build && npm start` e use Chrome DevTools → Application.

## Deploy

Deploy contínuo via [Vercel](https://vercel.com): importe o repositório, defina o diretório raiz como `frontend/` e o framework é detectado automaticamente.
