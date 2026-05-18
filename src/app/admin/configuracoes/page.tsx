"use client";

import { useState } from "react";
import {
  Bell,
  ChevronRight,
  KeyRound,
  Palette,
  Shield,
  Users,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  PageContainer,
  PageHeader,
} from "@/interface/layout/page-header";

interface Secao {
  id: string;
  icone: LucideIcon;
  titulo: string;
  descricao: string;
  items: { label: string; valor: string }[];
}

const SECOES: Secao[] = [
  {
    id: "equipe",
    icone: Users,
    titulo: "Equipe e permissões",
    descricao:
      "Gerencie perfis (Admin, Almoxarife, Operário) e o que cada um pode acessar.",
    items: [
      { label: "Usuários ativos", valor: "6" },
      { label: "Perfis configurados", valor: "3" },
      { label: "Convites pendentes", valor: "0" },
    ],
  },
  {
    id: "seguranca",
    icone: Shield,
    titulo: "Segurança",
    descricao:
      "Política de senha, 2FA e auditoria de acessos sensíveis.",
    items: [
      { label: "2FA obrigatório para admin", valor: "Ativo" },
      { label: "Política de senha", valor: "Mínimo 10 caracteres" },
      { label: "Retenção de logs", valor: "12 meses" },
    ],
  },
  {
    id: "notificacoes",
    icone: Bell,
    titulo: "Notificações",
    descricao:
      "Configure alertas por e-mail e push para incidentes operacionais.",
    items: [
      { label: "Alerta de CNH vencendo", valor: "90 dias" },
      { label: "Alerta de manutenção", valor: "90% do intervalo" },
      { label: "E-mails diários para admin", valor: "Resumo às 08:00" },
    ],
  },
  {
    id: "integracoes",
    icone: KeyRound,
    titulo: "Integrações",
    descricao:
      "API keys, webhooks e conectores externos (ERPs fiscais, NFe).",
    items: [
      { label: "API keys ativas", valor: "0" },
      { label: "Webhooks configurados", valor: "0" },
      { label: "Conectores", valor: "Nenhum" },
    ],
  },
  {
    id: "aparencia",
    icone: Palette,
    titulo: "Aparência",
    descricao: "Tema, logo e personalização visual da empresa.",
    items: [
      { label: "Tema atual", valor: "Corporativo sóbrio (azul/cinza)" },
      { label: "Logo personalizado", valor: "Não configurado" },
    ],
  },
];

export default function ConfiguracoesPage() {
  const [aberta, setAberta] = useState<Secao | null>(null);
  return (
    <PageContainer>
      <PageHeader
        titulo="Configurações"
        descricao="Preferências da organização e da sua conta."
      />

      <div className="grid gap-3 md:grid-cols-2">
        {SECOES.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setAberta(s)}
            className="text-left"
          >
            <Card className="hover:bg-muted/30 hover:border-primary/40 transition-colors cursor-pointer">
              <CardHeader className="flex flex-row items-start gap-4">
                <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center shrink-0">
                  <s.icone className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-base">{s.titulo}</CardTitle>
                  <CardDescription className="mt-1">
                    {s.descricao}
                  </CardDescription>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0 mt-1" />
              </CardHeader>
              <CardContent />
            </Card>
          </button>
        ))}
      </div>

      <Dialog open={Boolean(aberta)} onOpenChange={(o) => !o && setAberta(null)}>
        <DialogContent className="max-w-lg">
          {aberta && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <aberta.icone className="h-5 w-5" />
                  {aberta.titulo}
                </DialogTitle>
                <DialogDescription>{aberta.descricao}</DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                <div className="space-y-2">
                  {aberta.items.map((it) => (
                    <div
                      key={it.label}
                      className="flex items-center justify-between text-sm py-2 border-b border-border last:border-0"
                    >
                      <span className="text-muted-foreground">{it.label}</span>
                      <span className="font-medium">{it.valor}</span>
                    </div>
                  ))}
                </div>
                <Separator />
                <div className="space-y-2">
                  <Label htmlFor="nota">Anotação interna</Label>
                  <Input
                    id="nota"
                    placeholder="Notas sobre essa configuração..."
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" onClick={() => setAberta(null)}>
                    Fechar
                  </Button>
                  <Button
                    onClick={() => {
                      toast.success(`${aberta.titulo} — alterações salvas.`);
                      setAberta(null);
                    }}
                  >
                    Salvar
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
