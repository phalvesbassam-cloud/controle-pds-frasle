import {
  LayoutDashboard,
  ListChecks,
  KanbanSquare,
  FileBarChart,
  RefreshCw,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { PDS_QUERY_KEY } from "@/hooks/usePDs";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Dashboard } from "@/pages/Dashboard";
import { PDList } from "@/pages/PDList";
import { KanbanView } from "@/pages/Kanban";
import { Relatorios } from "@/pages/Relatorios";
import { FiltersProvider } from "@/contexts/FiltersContext";
import { GlobalFiltersBar } from "@/components/GlobalFiltersBar";

type ViewKey = "dashboard" | "pds" | "kanban" | "relatorios";

type NavItem = {
  key: ViewKey;
  label: string;
  icon: typeof LayoutDashboard;
};
const NAV: NavItem[] = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "pds", label: "Controle de PDs", icon: ListChecks },
  { key: "kanban", label: "Kanban", icon: KanbanSquare },
  { key: "relatorios", label: "Relatórios", icon: FileBarChart },
];

export function AppShell() {
  return (
    <FiltersProvider>
      <Shell />
    </FiltersProvider>
  );
}

function Shell() {
  const [view, setView] = useState<ViewKey>("dashboard");
  const qc = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    await qc.invalidateQueries({ queryKey: PDS_QUERY_KEY });
    setTimeout(() => setRefreshing(false), 600);
  };

  const currentLabel = NAV.find((n) => n.key === view)?.label ?? "Sistema";

  return (
    <div className="flex min-h-screen w-full bg-gradient-to-br from-background to-muted/40 text-foreground">
      {/* Collapsing sidebar: 56px collapsed, expands to 240px on hover (overlay) */}
      <aside
        className={cn(
          "group/sb fixed inset-y-0 left-0 z-40 hidden md:flex flex-col",
          "w-14 hover:w-60 transition-[width] duration-300 ease-out",
          "bg-sidebar text-sidebar-foreground border-r border-sidebar-border shadow-xl",
          "overflow-hidden",
        )}
      >
        <div className="h-14 flex items-center justify-center bg-white border-b border-sidebar-border shrink-0 px-2">
<img
  src="/fraslelogo.png"
  alt="Frasle Mobility"
  className="h-7 group-hover/sb:h-9 transition-all duration-300 object-contain"
/>
        </div>
        <div className="px-3 py-3 border-b border-sidebar-border whitespace-nowrap opacity-0 group-hover/sb:opacity-100 transition-opacity duration-200">
          <p className="text-[10px] uppercase tracking-widest text-sidebar-foreground/60">
            Engenharia
          </p>
          <p className="text-sm font-semibold">Controle de PDs</p>
        </div>
        <nav className="flex-1 py-3 space-y-1 px-2">
          {NAV.map((item) => {
            const active = view === item.key;
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setView(item.key)}
                title={item.label}
                className={cn(
                  "relative w-full flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-all",
                  "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  active
                    ? "bg-sidebar-primary text-sidebar-primary-foreground font-semibold shadow-md shadow-primary/20"
                    : "text-sidebar-foreground/80",
                )}
              >
                {active && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-white/80" />
                )}
                <Icon className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap opacity-0 group-hover/sb:opacity-100 transition-opacity duration-200">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
        <div className="px-3 py-3 border-t border-sidebar-border text-[10px] text-sidebar-foreground/50 whitespace-nowrap opacity-0 group-hover/sb:opacity-100 transition-opacity duration-200">
          Frasle Mobility © {new Date().getFullYear()}
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 md:ml-14">
        <header className="sticky top-0 z-30 h-14 flex items-center justify-between border-b bg-card/90 backdrop-blur supports-[backdrop-filter]:bg-card/75 px-4 md:px-6 shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-7 w-1 bg-gradient-to-b from-primary to-primary/60 rounded-sm" />
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground leading-none">
                Frasle Mobility · Engenharia
              </p>
              <h1 className="text-sm font-bold tracking-wide uppercase text-foreground truncate">
                {currentLabel}
              </h1>
            </div>
          </div>
          <button
            onClick={refresh}
            className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-semibold hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all shadow-sm"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", refreshing && "animate-spin")} />
            Atualizar dados
          </button>
        </header>
        <main className="flex-1 overflow-auto p-4 md:p-6 space-y-4 max-w-[1800px] w-full mx-auto">
          <GlobalFiltersBar />
          <div className="animate-fade-in">
            {view === "dashboard" && <Dashboard />}
            {view === "pds" && <PDList />}
            {view === "kanban" && <KanbanView />}
            {view === "relatorios" && <Relatorios />}
          </div>
        </main>
      </div>
    </div>
  );
}