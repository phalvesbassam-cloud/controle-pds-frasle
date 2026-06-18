export function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("pt-BR");
}

export function statusClass(status: string, etapa: string): string {
  if (/cancel/i.test(status)) return "bg-muted text-muted-foreground border-border";
  if (/conclu/i.test(etapa) || /conclu/i.test(status))
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (/aprov/i.test(status)) return "bg-blue-50 text-blue-700 border-blue-200";
  return "bg-amber-50 text-amber-700 border-amber-200";
}

export function ageBadgeClass(days: number, concluido: boolean): string {
  if (concluido) return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (days > 60) return "bg-red-50 text-red-700 border-red-200";
  if (days > 30) return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-muted text-muted-foreground border-border";
}