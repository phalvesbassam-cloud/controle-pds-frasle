import { useMemo, useState } from "react";
import { useFilteredPDs } from "@/hooks/useFilteredPDs";
import { LoadingState, ErrorState } from "@/components/StateMessage";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ETAPAS_KANBAN } from "@/types/pd";
import type { PD, PDEtapa } from "@/types/pd";
import { cn } from "@/lib/utils";
import { ageBadgeClass } from "@/lib/format";
import { PDDetailsDialog } from "@/components/PDDetailsDialog";
import { Clock, Factory, Layers } from "lucide-react";

function matchEtapa(p: PD, etapa: PDEtapa): boolean {
  const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return norm(p.etapa) === norm(etapa);
}

export function KanbanView() {
  const { data, isLoading, error } = useFilteredPDs();
  const [selected, setSelected] = useState<PD | null>(null);
  const cols = useMemo(() => {
    const pds = data ?? [];
    return ETAPAS_KANBAN.map((etapa) => ({
      etapa,
      items: pds.filter((p) => matchEtapa(p, etapa)),
    }));
  }, [data]);

  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState error={error} />;

  return (
    <>
      <div className="flex gap-4 overflow-x-auto pb-4 -mx-1 px-1">
        {cols.map((col) => {
          const isDone = /conclu/i.test(col.etapa);
          return (
            <div key={col.etapa} className="min-w-[300px] w-[300px] shrink-0">
              <div
                className={cn(
                  "rounded-t-xl px-3 py-2.5 flex items-center justify-between border-b-2",
                  isDone
                    ? "bg-emerald-50 border-emerald-500"
                    : "bg-card border-primary/70",
                )}
              >
                <h3 className="text-[11px] uppercase tracking-widest font-bold text-foreground truncate">
                  {col.etapa}
                </h3>
                <Badge
                  variant="outline"
                  className="font-mono text-[10px] font-bold bg-background"
                >
                  {col.items.length}
                </Badge>
              </div>
              <div className="space-y-2.5 bg-muted/30 rounded-b-xl p-2.5 min-h-[300px] border border-t-0 border-border/70">
                {col.items.map((p) => {
                  const concluido = isDone;
                  const ageTone = concluido
                    ? "border-l-emerald-500"
                    : p.diasEmAberto > 60
                      ? "border-l-red-500"
                      : p.diasEmAberto > 30
                        ? "border-l-amber-500"
                        : "border-l-primary";
                  return (
                    <Card
                      key={p.id}
                      onClick={() => setSelected(p)}
                      className={cn(
                        "group p-3 border-l-4 cursor-pointer transition-all duration-200",
                        "hover:shadow-lg hover:-translate-y-0.5 hover:border-l-[6px]",
                        ageTone,
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-bold text-primary text-sm tracking-tight">{p.pd}</p>
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[10px] font-mono font-bold gap-1",
                            ageBadgeClass(p.diasEmAberto, concluido),
                          )}
                        >
                          <Clock className="h-2.5 w-2.5" />
                          {concluido ? "OK" : `${p.diasEmAberto}d`}
                        </Badge>
                      </div>
                      <p className="text-[11px] font-mono text-muted-foreground mt-0.5 truncate">
                        {p.codigo}
                      </p>
                      <p className="text-xs mt-1.5 line-clamp-2 text-foreground font-medium">
                        {p.aplicacao || "—"}
                      </p>
                      <div className="mt-2.5 pt-2 border-t border-border/60 space-y-1 text-[10px] text-muted-foreground">
                        <div className="flex items-center gap-1.5 truncate">
                          <Factory className="h-2.5 w-2.5 shrink-0" />
                          <span className="truncate">{p.fornecedor || "—"}</span>
                        </div>
                        <div className="flex items-center gap-1.5 truncate">
                          <Layers className="h-2.5 w-2.5 shrink-0" />
                          <span className="truncate">{p.linha || "—"}</span>
                        </div>
                      </div>
                      <div className="mt-2">
                        <Badge
                          variant="outline"
                          className="text-[9px] uppercase tracking-wider font-semibold"
                        >
                          {p.status}
                        </Badge>
                      </div>
                    </Card>
                  );
                })}
                {col.items.length === 0 && (
                  <p className="text-xs text-muted-foreground/60 text-center py-8 italic">
                    Vazio
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <PDDetailsDialog pd={selected} onOpenChange={(o) => !o && setSelected(null)} />
    </>
  );
}