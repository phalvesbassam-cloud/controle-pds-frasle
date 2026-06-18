import { useMemo } from "react";
import { usePDs } from "@/hooks/usePDs";
import { useFilters } from "@/contexts/FiltersContext";
import type { PD } from "@/types/pd";

function includes(haystack: string, needle: string) {
  if (!needle) return true;
  return haystack.toLowerCase().includes(needle.toLowerCase());
}

export function useFilteredPDs() {
  const { data, isLoading, error, isFetching } = usePDs();
  const { filters } = useFilters();

  const raw = data ?? [];

const filtered = useMemo<PD[]>(() => {
    return raw.filter((p) => {
      if (filters.ano && String(p.ano) !== filters.ano) return false;
      if (!includes(p.pd, filters.pd)) return false;
      if (!includes(p.codigo, filters.codigo)) return false;
      if (!includes(p.aplicacao, filters.aplicacao)) return false;
      if (filters.fornecedor && p.fornecedor !== filters.fornecedor) return false;
      if (filters.linha && p.linha !== filters.linha) return false;
      if (filters.status && p.status !== filters.status) return false;
      return true;
    });
  }, [raw, filters]);

  const options = useMemo(() => {
    const uniq = (k: keyof PD) =>
      Array.from(new Set(raw.map((p) => String(p[k] ?? "")))).filter(Boolean).sort();

return {
  ano: uniq("ano"),
  fornecedor: uniq("fornecedor"),
  linha: uniq("linha"),
  status: uniq("status"),
  etapa: uniq("etapa"),
};
  }, [raw]);

  return { data: filtered, raw, options, isLoading, error, isFetching };
}