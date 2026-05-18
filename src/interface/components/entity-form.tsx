"use client";

import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface EntityFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: () => void;
  titulo: string;
  descricao?: string;
  icone?: React.ReactNode;
  size?: "md" | "lg" | "xl";
  children: React.ReactNode;
  textoSalvar?: string;
}

export function EntityFormDialog({
  open,
  onClose,
  onSubmit,
  titulo,
  descricao,
  icone,
  size = "md",
  children,
  textoSalvar = "Salvar",
}: EntityFormDialogProps) {
  const maxW =
    size === "xl" ? "max-w-3xl" : size === "lg" ? "max-w-2xl" : "max-w-lg";
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className={cn(maxW, "max-h-[90vh] overflow-y-auto")}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {icone}
            {titulo}
          </DialogTitle>
          {descricao && <DialogDescription>{descricao}</DialogDescription>}
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
          className="space-y-4"
        >
          {children}
          <DialogFooter className="-mx-6 px-6 pt-3 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              <X className="h-4 w-4" />
              Cancelar
            </Button>
            <Button type="submit">
              <Check className="h-4 w-4" />
              {textoSalvar}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function Campo({
  rotulo,
  htmlFor,
  obrigatorio,
  ajuda,
  className,
  children,
}: {
  rotulo: string;
  htmlFor?: string;
  obrigatorio?: boolean;
  ajuda?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={htmlFor}>
        {rotulo}
        {obrigatorio && <span className="text-rose-600 ml-0.5">*</span>}
      </Label>
      {children}
      {ajuda && <p className="text-[11px] text-muted-foreground">{ajuda}</p>}
    </div>
  );
}

export function Linha({
  cols = 2,
  children,
}: {
  cols?: 1 | 2 | 3 | 4;
  children: React.ReactNode;
}) {
  const map = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-3",
    4: "grid-cols-2 sm:grid-cols-4",
  };
  return <div className={cn("grid gap-3", map[cols])}>{children}</div>;
}
