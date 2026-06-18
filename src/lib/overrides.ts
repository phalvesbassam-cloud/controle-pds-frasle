import type { PD } from "@/types/pd";

const KEY = "pd_overrides_v1";

export type PDOverride = Partial<
  Pick<
    PD,
    | "pd"
    | "codigo"
    | "linha"
    | "aplicacao"
    | "fornecedor"
    | "dataInicio"
    | "dataConclusao"
    | "etapa"
    | "status"
    | "numeroInformativo"
    | "observacoes"
  >
>;

export function loadOverrides(): Record<string, PDOverride> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Record<string, PDOverride>) : {};
  } catch {
    return {};
  }
}

export function savePDOverride(id: string, patch: PDOverride): void {
  if (typeof window === "undefined") return;
  const all = loadOverrides();
  all[id] = { ...(all[id] ?? {}), ...patch };
  window.localStorage.setItem(KEY, JSON.stringify(all));
}

export function clearOverride(id: string): void {
  if (typeof window === "undefined") return;
  const all = loadOverrides();
  delete all[id];
  window.localStorage.setItem(KEY, JSON.stringify(all));
}

export function daysSince(iso: string | null): number {
  if (!iso) return 0;
  const d = new Date(iso).getTime();
  if (isNaN(d)) return 0;
  return Math.max(0, Math.floor((Date.now() - d) / (1000 * 60 * 60 * 24)));
}

export function applyOverrides(list: PD[]): PD[] {
  const ov = loadOverrides();
  if (!Object.keys(ov).length) return list;
  return list.map((p) => {
    const o = ov[p.id];
    if (!o) return p;
    const merged: PD = { ...p, ...o };
    const isConcluido = /conclu/i.test(merged.status) || /conclu/i.test(merged.etapa);
    merged.diasEmAberto = isConcluido ? 0 : daysSince(merged.dataInicio);
    merged.diasSemAtualizacao = daysSince(
      merged.lancamento || merged.dataConclusao || merged.dataInicio,
    );
    merged.ano = merged.dataInicio ? new Date(merged.dataInicio).getFullYear() : null;
    return merged;
  });
}