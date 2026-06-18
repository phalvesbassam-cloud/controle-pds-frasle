import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

export type GlobalFilters = {
  ano: string;
  pd: string;
  codigo: string;
  aplicacao: string;
  fornecedor: string;
  linha: string;
  status: string;
};

const EMPTY: GlobalFilters = {
  ano: "",
  pd: "",
  codigo: "",
  aplicacao: "",
  fornecedor: "",
  linha: "",
  status: "",
};

type Ctx = {
  filters: GlobalFilters;
  set: <K extends keyof GlobalFilters>(k: K, v: string) => void;
  reset: () => void;
  activeCount: number;
};

const FiltersCtx = createContext<Ctx | null>(null);

export function FiltersProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<GlobalFilters>(EMPTY);

  const value = useMemo<Ctx>(
    () => ({
      filters,
      set: (k, v) => setFilters((f) => ({ ...f, [k]: v })),
      reset: () => setFilters(EMPTY),
      activeCount: Object.values(filters).filter((v) => v && v.trim() !== "").length,
    }),
    [filters],
  );

  return <FiltersCtx.Provider value={value}>{children}</FiltersCtx.Provider>;
}

export function useFilters(): Ctx {
  const ctx = useContext(FiltersCtx);
  if (!ctx) throw new Error("useFilters must be used inside FiltersProvider");
  return ctx;
}