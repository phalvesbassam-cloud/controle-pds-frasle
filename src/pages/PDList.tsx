import { useMemo, useState } from "react";
import { useFilteredPDs } from "@/hooks/useFilteredPDs";
import { LoadingState, ErrorState } from "@/components/StateMessage";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Eye, Pencil, ArrowUpDown, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { formatDate, statusClass, ageBadgeClass } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { PD } from "@/types/pd";
import { PDDetailsDialog } from "@/components/PDDetailsDialog";

const PAGE_SIZE = 20;

type SortKey = keyof Pick<
  PD,
  "pd" | "codigo" | "linha" | "fornecedor" | "dataInicio" | "etapa" | "status" | "dataConclusao"
>;

export function PDList() {
  const { data, raw, isLoading, error } = useFilteredPDs();
  const [q, setQ] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("pd");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<PD | null>(null);
  const [editing, setEditing] = useState(false);

  const pds = data ?? [];

  const filtered = useMemo(() => {
    const lc = q.trim().toLowerCase();
    if (!lc) return pds;
    return pds.filter((p) => {
      const blob = `${p.pd} ${p.codigo} ${p.aplicacao} ${p.fornecedor} ${p.linha} ${p.numeroInformativo}`.toLowerCase();
      return blob.includes(lc);
    });
  }, [pds, q]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    arr.sort((a, b) => {
      const av = a[sortKey] ?? "";
      const bv = b[sortKey] ?? "";
      const cmp = String(av).localeCompare(String(bv), "pt-BR", { numeric: true });
      return sortDir === "asc" ? cmp : -cmp;
    });
    return arr;
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = sorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const toggleSort = (k: SortKey) => {
    if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(k);
      setSortDir("asc");
    }
  };

  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState error={error} />;

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
          <div className="relative flex-1">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Buscar por PD, código, aplicação, fornecedor, informativo..."
              className="pl-9"
            />
          </div>
          <p className="text-xs text-muted-foreground whitespace-nowrap">
            {sorted.length} de {raw.length} registros
          </p>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/60">
                <SortableHeader k="pd" current={sortKey} onClick={toggleSort}>PD</SortableHeader>
                <SortableHeader k="codigo" current={sortKey} onClick={toggleSort}>Código</SortableHeader>
                <SortableHeader k="linha" current={sortKey} onClick={toggleSort}>Linha</SortableHeader>
                <TableHead>Aplicação</TableHead>
                <SortableHeader k="fornecedor" current={sortKey} onClick={toggleSort}>Fornecedor</SortableHeader>
                <SortableHeader k="dataInicio" current={sortKey} onClick={toggleSort}>Início</SortableHeader>
                <SortableHeader k="etapa" current={sortKey} onClick={toggleSort}>Etapa</SortableHeader>
                <SortableHeader k="status" current={sortKey} onClick={toggleSort}>Status</SortableHeader>
                <TableHead>Dias</TableHead>
                <TableHead>Conclusão</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageItems.map((p) => {
                const concluido = /conclu/i.test(p.etapa) || /conclu/i.test(p.status);
                return (
                  <TableRow key={p.id} className="hover:bg-muted/30">
                    <TableCell className="font-semibold text-primary">{p.pd}</TableCell>
                    <TableCell className="font-mono text-xs">{p.codigo}</TableCell>
                    <TableCell>{p.linha}</TableCell>
                    <TableCell className="max-w-[280px] truncate" title={p.aplicacao}>
                      {p.aplicacao}
                    </TableCell>
                    <TableCell className="text-xs">{p.fornecedor}</TableCell>
                    <TableCell className="text-xs">{formatDate(p.dataInicio)}</TableCell>
                    <TableCell className="text-xs">{p.etapa}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn("text-[10px] font-medium", statusClass(p.status, p.etapa))}
                      >
                        {p.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn("text-[10px] font-mono", ageBadgeClass(p.diasEmAberto, concluido))}
                      >
                        {concluido ? "OK" : `${p.diasEmAberto}d`}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs">{formatDate(p.dataConclusao)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          title="Visualizar"
                          onClick={() => {
                            setSelected(p);
                            setEditing(false);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          title="Editar"
                          onClick={() => {
                            setSelected(p);
                            setEditing(true);
                          }}
                        >
                          <Pencil className="h-4 w-4 text-primary" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              {pageItems.length === 0 && (
                <TableRow>
                  <TableCell colSpan={11} className="text-center text-sm text-muted-foreground py-8">
                    Nenhum PD encontrado com os filtros atuais.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex items-center justify-between border-t bg-muted/30 px-4 py-2 text-xs">
          <span className="text-muted-foreground">
            Página {safePage} de {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <Button
              size="sm"
              variant="outline"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </Card>

      <PDDetailsDialog
        pd={selected}
        initialEdit={editing}
        onOpenChange={(o) => !o && setSelected(null)}
      />
    </div>
  );
}

function SortableHeader({
  k,
  current,
  onClick,
  children,
}: {
  k: SortKey;
  current: SortKey;
  onClick: (k: SortKey) => void;
  children: React.ReactNode;
}) {
  return (
    <TableHead>
      <button
        onClick={() => onClick(k)}
        className={cn(
          "flex items-center gap-1 text-xs uppercase tracking-wide hover:text-foreground",
          current === k ? "text-foreground font-semibold" : "text-muted-foreground",
        )}
      >
        {children}
        <ArrowUpDown className="h-3 w-3" />
      </button>
    </TableHead>
  );
}
