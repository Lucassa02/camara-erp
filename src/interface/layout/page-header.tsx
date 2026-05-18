import { cn } from "@/lib/utils";

interface PageHeaderProps {
  titulo: string;
  descricao?: string;
  acoes?: React.ReactNode;
  className?: string;
}

export function PageHeader({ titulo, descricao, acoes, className }: PageHeaderProps) {
  return (
    <div className={cn("flex items-start justify-between gap-4 mb-6", className)}>
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {titulo}
        </h1>
        {descricao && (
          <p className="text-sm text-muted-foreground mt-1">{descricao}</p>
        )}
      </div>
      {acoes && <div className="flex items-center gap-2 shrink-0">{acoes}</div>}
    </div>
  );
}

export function PageContainer({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("p-6 lg:p-8 max-w-[1600px] mx-auto", className)}>{children}</div>
  );
}
