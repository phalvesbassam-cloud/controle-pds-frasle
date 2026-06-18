import { useMemo } from "react";
import { useFilteredPDs } from "@/hooks/useFilteredPDs";
import { LoadingState, ErrorState } from "@/components/StateMessage";
import { Card } from "@/components/ui/card";
import {
  Activity,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Layers,
  TrendingUp,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from "recharts";
import type { PD } from "@/types/pd";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";

const RED = "oklch(0.58 0.235 27)";
const COLORS = [RED, "#1f1f1f", "#6b7280", "#d1d5db", "#9ca3af", "#374151"];

function countBy<T extends string>(items: PD[], fn: (p: PD) => T): Record<string, number> {
  const out: Record<string, number> = {};
  for (const p of items) {
    const k = fn(p) || "—";
    out[k] = (out[k] || 0) + 1;
  }
  return out;
}

export function Dashboard() {
  const { data, isLoading, error } = useFilteredPDs();

  const metrics = useMemo(() => {
    const pds = data ?? [];
    const concluido = pds.filter((p) => /conclu/i.test(p.etapa) || /conclu/i.test(p.status));
    const aprovados = pds.filter((p) => /aprov/i.test(p.status));
    const cancelados = pds.filter((p) => /cancel/i.test(p.status));
    const emAndamento = pds.filter((p) => /andamento/i.test(p.status));
    const atrasados = pds.filter(
      (p) => p.diasEmAberto > 60 && !/conclu/i.test(p.etapa) && !/cancel/i.test(p.status),
    );
    return {
      total: pds.length,
      concluido: concluido.length,
      aprovados: aprovados.length,
      cancelados: cancelados.length,
      emAndamento: emAndamento.length,
      atrasados: atrasados.length,
      progresso: pds.length ? Math.round((concluido.length / pds.length) * 100) : 0,
    };
  }, [data]);

  const charts = useMemo(() => {
    const pds = data ?? [];
    const toData = (obj: Record<string, number>) =>
      Object.entries(obj)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);
    return {
      porStatus: toData(countBy(pds, (p) => p.status)),
      porEtapa: toData(countBy(pds, (p) => p.etapa)),
      porFornecedor: toData(countBy(pds, (p) => p.fornecedor)).slice(0, 8),
      porAno: toData(countBy(pds, (p) => String(p.ano ?? "—"))).sort((a, b) =>
        a.name.localeCompare(b.name),
      ),
    };
  }, [data]);

  const atencao = useMemo(() => {
    const pds = data ?? [];
    const ativos = pds.filter(
      (p) => !/conclu/i.test(p.etapa) && !/cancel/i.test(p.status),
    );
    return {
      mais60: ativos.filter((p) => p.diasEmAberto > 60).slice(0, 8),
      entre3060: ativos.filter((p) => p.diasEmAberto > 30 && p.diasEmAberto <= 60).slice(0, 8),
      semAtualizacao: ativos
        .filter((p) => p.diasSemAtualizacao > 45)
        .sort((a, b) => b.diasSemAtualizacao - a.diasSemAtualizacao)
        .slice(0, 8),
    };
  }, [data]);

  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState error={error} />;

  return (
    <div className="space-y-6">
      {/* Progress hero */}
      <Card className="relative overflow-hidden p-5 bg-gradient-to-br from-sidebar to-sidebar/90 text-sidebar-foreground border-0 shadow-lg">
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-sidebar-foreground/60 flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-primary" /> Andamento global
            </p>
            <p className="text-3xl font-black mt-1">
              {metrics.progresso}%{" "}
              <span className="text-sm font-medium text-sidebar-foreground/70">concluídos</span>
            </p>
            <p className="text-xs text-sidebar-foreground/60 mt-1">
              {metrics.concluido} de {metrics.total} PDs finalizados ·{" "}
              {metrics.atrasados} em atraso crítico
            </p>
          </div>
          <div className="w-full md:w-72">
            <div className="h-3 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary via-primary to-primary/70 transition-all duration-700 ease-out"
                style={{ width: `${metrics.progresso}%` }}
              />
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <Metric icon={Layers} label="Total de PDs" value={metrics.total} />
        <Metric icon={Activity} label="Em andamento" value={metrics.emAndamento} tone="amber" />
        <Metric icon={CheckCircle2} label="Aprovados" value={metrics.aprovados} tone="blue" />
        <Metric icon={CheckCircle2} label="Concluídos" value={metrics.concluido} tone="emerald" />
        <Metric icon={XCircle} label="Cancelados" value={metrics.cancelados} tone="muted" />
        <Metric icon={AlertTriangle} label="Atrasados (+60d)" value={metrics.atrasados} tone="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="PDs por Status">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={charts.porStatus}
                dataKey="value"
                nameKey="name"
                outerRadius={90}
                label={(e) => `${e.name} (${e.value})`}
              >
                {charts.porStatus.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="PDs por Etapa">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={charts.porEtapa}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-15} height={50} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" fill={RED} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="PDs por Fornecedor (Top 8)">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={charts.porFornecedor} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={80} />
              <Tooltip />
              <Bar dataKey="value" fill="#1f1f1f" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="PDs por Ano">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={charts.porAno}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" fill={RED} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <Card className="border-l-4 border-l-primary p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="h-4 w-4 text-primary" />
          <h2 className="font-semibold uppercase tracking-wide text-sm">Painel de Atenção</h2>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <AttentionList title="Parados há mais de 60 dias" tone="red" items={atencao.mais60} />
          <AttentionList title="Parados há mais de 30 dias" tone="amber" items={atencao.entre3060} />
          <AttentionList title="Sem atualização recente (+45d)" tone="muted" items={atencao.semAtualizacao} />
        </div>
      </Card>
    </div>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  tone = "default",
}: {
  icon: typeof Activity;
  label: string;
  value: number;
  tone?: "default" | "red" | "amber" | "emerald" | "blue" | "muted";
}) {
  const toneText = {
    default: "text-foreground",
    red: "text-red-600",
    amber: "text-amber-600",
    emerald: "text-emerald-600",
    blue: "text-blue-600",
    muted: "text-muted-foreground",
  }[tone];
  const toneBg = {
    default: "bg-foreground/5",
    red: "bg-red-500/10",
    amber: "bg-amber-500/10",
    emerald: "bg-emerald-500/10",
    blue: "bg-blue-500/10",
    muted: "bg-muted",
  }[tone];
  const toneAccent = {
    default: "from-foreground/40 to-foreground/10",
    red: "from-red-500 to-red-300",
    amber: "from-amber-500 to-amber-300",
    emerald: "from-emerald-500 to-emerald-300",
    blue: "from-blue-500 to-blue-300",
    muted: "from-muted-foreground/40 to-muted-foreground/10",
  }[tone];
  return (
    <Card className="group relative p-4 overflow-hidden transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 cursor-default">
      <div className={cn("absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r", toneAccent)} />
      <div className="flex items-center justify-between mb-1">
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">
          {label}
        </p>
        <div className={cn("p-1.5 rounded-md transition-transform group-hover:scale-110", toneBg)}>
          <Icon className={cn("h-3.5 w-3.5", toneText)} />
        </div>
      </div>
      <p className={cn("text-2xl font-black tabular-nums tracking-tight", toneText)}>{value}</p>
    </Card>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="p-4 transition-all duration-200 hover:shadow-md">
      <h3 className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-3">
        {title}
      </h3>
      {children}
    </Card>
  );
}

function AttentionList({
  title,
  tone,
  items,
}: {
  title: string;
  tone: "red" | "amber" | "muted";
  items: PD[];
}) {
  const toneClass = {
    red: "border-l-red-500 bg-red-50/40",
    amber: "border-l-amber-500 bg-amber-50/40",
    muted: "border-l-gray-400 bg-muted/40",
  }[tone];
  return (
    <div className={cn("rounded-md border-l-4 p-3", toneClass)}>
      <p className="text-xs font-semibold mb-2">{title}</p>
      {items.length === 0 ? (
        <p className="text-xs text-muted-foreground">Nenhum PD nesta categoria.</p>
      ) : (
        <ul className="space-y-1.5 text-xs">
          {items.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-2">
              <span className="truncate">
                <strong>{p.pd}</strong> · {p.codigo} · {p.aplicacao}
              </span>
              <span className="shrink-0 text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {p.diasEmAberto}d · {formatDate(p.dataInicio)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}