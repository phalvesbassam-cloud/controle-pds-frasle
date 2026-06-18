import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Filter, X } from "lucide-react";
import { useFilters } from "@/contexts/FiltersContext";
import { useFilteredPDs } from "@/hooks/useFilteredPDs";

const ALL = "__all__";

export function GlobalFiltersBar() {
  const { filters, set, reset, activeCount } = useFilters();
  const { options, data, raw } = useFilteredPDs();

  return (
    <div className="rounded-xl border border-border/70 bg-card/80 backdrop-blur supports-[backdrop-filter]:bg-card/70 shadow-sm p-3 md:p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-muted-foreground">
          <Filter className="h-3.5 w-3.5 text-primary" />
          Filtros globais
          {activeCount > 0 && (
            <span className="ml-1 inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
              {activeCount}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground tabular-nums">
            {data.length} <span className="opacity-60">de {raw.length}</span>
          </span>

          {activeCount > 0 && (
            <Button size="sm" variant="ghost" onClick={reset} className="h-7 px-2 text-xs">
              <X className="h-3 w-3 mr-1" /> Limpar
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2">
        <SelectFilter
          label="Ano"
          value={filters.ano}
          onChange={(v) => set("ano", v)}
          options={options.ano}
        />

        <Input
          placeholder="PD"
          value={filters.pd}
          onChange={(e) => set("pd", e.target.value)}
          className="h-9 text-xs"
        />

        <Input
          placeholder="Código"
          value={filters.codigo}
          onChange={(e) => set("codigo", e.target.value)}
          className="h-9 text-xs font-mono"
        />

        <Input
          placeholder="Aplicação"
          value={filters.aplicacao}
          onChange={(e) => set("aplicacao", e.target.value)}
          className="h-9 text-xs"
        />

        <SelectFilter
          label="Fornecedor"
          value={filters.fornecedor}
          onChange={(v) => set("fornecedor", v)}
          options={options.fornecedor}
        />

        <SelectFilter
          label="Linha"
          value={filters.linha}
          onChange={(v) => set("linha", v)}
          options={options.linha}
        />

        <SelectFilter
          label="Status"
          value={filters.status}
          onChange={(v) => set("status", v)}
          options={options.status}
        />
      </div>
    </div>
  );
}

function SelectFilter({
  label,
  value,
  onChange,
  options = [],
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options?: string[];
}) {
  const safeOptions = Array.from(
    new Set(
      options
        .map((o) => String(o ?? "").trim())
        .filter((o) => o !== "" && o !== "__all__")
    )
  );

  return (
    <Select value={value || ALL} onValueChange={(v) => onChange(v === ALL ? "" : v)}>
      <SelectTrigger className="h-9 text-xs">
        <SelectValue placeholder={label} />
      </SelectTrigger>

      <SelectContent>
        <SelectItem value={ALL}>Todos · {label}</SelectItem>

        {safeOptions.map((o) => (
          <SelectItem key={`${label}-${o}`} value={o}>
            {o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}