import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDate, statusClass, ageBadgeClass } from "@/lib/format";
import type { PD } from "@/types/pd";
import { ETAPAS_KANBAN } from "@/types/pd";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { savePDOverride } from "@/lib/overrides";
import { useQueryClient } from "@tanstack/react-query";
import { PDS_QUERY_KEY } from "@/hooks/usePDs";
import { Pencil, Save, X, CalendarDays, Factory, Tag, Layers, Activity, FileText } from "lucide-react";

const STATUS_OPTIONS = ["Em andamento", "Aprovado", "Concluído", "Cancelado"];

function toInputDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

function fromInputDate(s: string): string | null {
  if (!s) return null;
  const d = new Date(s + "T00:00:00");
  return isNaN(d.getTime()) ? null : d.toISOString();
}

export function PDDetailsDialog({
  pd,
  initialEdit = false,
  onOpenChange,
}: {
  pd: PD | null;
  initialEdit?: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const qc = useQueryClient();
  const [editing, setEditing] = useState(initialEdit);
  const [form, setForm] = useState<PD | null>(pd);

  useEffect(() => {
    setForm(pd);
    setEditing(initialEdit);
  }, [pd, initialEdit]);

  if (!pd || !form) {
    return (
      <Dialog open={false} onOpenChange={onOpenChange}>
        <DialogContent />
      </Dialog>
    );
  }

  const concluido = /conclu/i.test(form.etapa) || /conclu/i.test(form.status);

  const update = <K extends keyof PD>(k: K, v: PD[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));

  const handleSave = () => {
    savePDOverride(pd.id, {
      pd: form.pd,
      codigo: form.codigo,
      linha: form.linha,
      aplicacao: form.aplicacao,
      fornecedor: form.fornecedor,
      dataInicio: form.dataInicio,
      dataConclusao: form.dataConclusao,
      etapa: form.etapa,
      status: form.status,
      numeroInformativo: form.numeroInformativo,
      observacoes: form.observacoes,
    });
    qc.invalidateQueries({ queryKey: PDS_QUERY_KEY });
    setEditing(false);
  };

  return (
    <Dialog open={!!pd} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl p-0 overflow-hidden">
        {/* Premium header */}
        <div className="relative bg-gradient-to-br from-sidebar via-sidebar to-primary/30 text-sidebar-foreground p-5">
          <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(ellipse_at_top_right,white,transparent_60%)]" />
          <DialogHeader className="relative space-y-1">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-sidebar-foreground/60">
              <Tag className="h-3 w-3" /> Projeto de Desenvolvimento
            </div>
            <DialogTitle className="flex flex-wrap items-center gap-3 text-white">
              <span className="text-2xl font-black text-primary-foreground bg-primary px-3 py-1 rounded-md shadow-md">
                {form.pd}
              </span>
              <span className="font-mono text-base text-white/90">{form.codigo}</span>
              <Badge
                variant="outline"
                className={cn("ml-auto border-0 font-semibold", statusClass(form.status, form.etapa))}
              >
                {form.status}
              </Badge>
            </DialogTitle>
            <DialogDescription className="text-sidebar-foreground/80 line-clamp-2">
              {form.aplicacao || "Sem descrição da aplicação."}
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Body */}
        <div className="max-h-[60vh] overflow-y-auto p-5 space-y-4">
          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-2">
            <Stat
              icon={CalendarDays}
              label="Início"
              value={formatDate(form.dataInicio)}
            />
            <Stat
              icon={Activity}
              label="Dias em aberto"
              value={`${form.diasEmAberto}d`}
              accent={ageBadgeClass(form.diasEmAberto, concluido)}
            />
            <Stat
              icon={Layers}
              label="Etapa"
              value={form.etapa}
            />
          </div>

          {editing ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <FormField label="PD">
                <Input value={form.pd} onChange={(e) => update("pd", e.target.value)} />
              </FormField>
              <FormField label="Código">
                <Input
                  value={form.codigo}
                  className="font-mono"
                  onChange={(e) => update("codigo", e.target.value)}
                />
              </FormField>
              <FormField label="Linha">
                <Input value={form.linha} onChange={(e) => update("linha", e.target.value)} />
              </FormField>
              <FormField label="Fornecedor">
                <Input
                  value={form.fornecedor}
                  onChange={(e) => update("fornecedor", e.target.value)}
                />
              </FormField>
              <FormField label="Aplicação" full>
                <Input
                  value={form.aplicacao}
                  onChange={(e) => update("aplicacao", e.target.value)}
                />
              </FormField>
              <FormField label="Data de início">
                <Input
                  type="date"
                  value={toInputDate(form.dataInicio)}
                  onChange={(e) => update("dataInicio", fromInputDate(e.target.value))}
                />
              </FormField>
              <FormField label="Data de conclusão">
                <Input
                  type="date"
                  value={toInputDate(form.dataConclusao)}
                  onChange={(e) => update("dataConclusao", fromInputDate(e.target.value))}
                />
              </FormField>
              <FormField label="Etapa">
                <Select value={form.etapa} onValueChange={(v) => update("etapa", v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ETAPAS_KANBAN.map((e) => (
                      <SelectItem key={e} value={e}>
                        {e}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
              <FormField label="Status">
                <Select value={form.status} onValueChange={(v) => update("status", v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
              <FormField label="Nº Informativo" full>
                <Input
                  value={form.numeroInformativo}
                  onChange={(e) => update("numeroInformativo", e.target.value)}
                />
              </FormField>
              <FormField label="Observações" full>
                <Textarea
                  rows={3}
                  value={form.observacoes}
                  onChange={(e) => update("observacoes", e.target.value)}
                />
              </FormField>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <ReadField icon={Layers} label="Linha" value={form.linha} />
              <ReadField icon={Factory} label="Fornecedor" value={form.fornecedor} />
              <ReadField icon={CalendarDays} label="Início" value={formatDate(form.dataInicio)} />
              <ReadField
                icon={CalendarDays}
                label="Conclusão"
                value={formatDate(form.dataConclusao)}
              />
              <ReadField
                icon={CalendarDays}
                label="Lançamento"
                value={formatDate(form.lancamento)}
              />
              <ReadField icon={FileText} label="Nº Informativo" value={form.numeroInformativo || "—"} />
              <ReadField
                icon={Activity}
                label="Sem atualização"
                value={`${form.diasSemAtualizacao} dias`}
              />
              <ReadField icon={Tag} label="Ano" value={form.ano ? String(form.ano) : "—"} />
              {form.observacoes && (
                <div className="md:col-span-2 rounded-md border bg-muted/40 p-3">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold mb-1">
                    Observações
                  </p>
                  <p className="text-sm whitespace-pre-wrap">{form.observacoes}</p>
                </div>
              )}
            </div>
          )}

          <div className="rounded-md border border-dashed border-border bg-muted/40 p-3 text-[11px] text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Persistência:</strong> as alterações são salvas
            localmente neste navegador e sobrepostas à leitura da planilha. A camada está pronta
            para gravação direta no Google Sheets quando a permissão de escrita for habilitada.
          </div>
        </div>

        <DialogFooter className="border-t bg-muted/30 px-5 py-3">
          {editing ? (
            <>
              <Button variant="ghost" onClick={() => { setForm(pd); setEditing(false); }}>
                <X className="h-4 w-4 mr-1" /> Cancelar
              </Button>
              <Button onClick={handleSave}>
                <Save className="h-4 w-4 mr-1" /> Salvar alterações
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => onOpenChange(false)}>
                Fechar
              </Button>
              <Button onClick={() => setEditing(true)}>
                <Pencil className="h-4 w-4 mr-1" /> Editar PD
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: typeof Activity;
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className={cn("rounded-lg border bg-card p-3 transition-all hover:shadow-md", accent)}>
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-semibold opacity-70">
        <Icon className="h-3 w-3" /> {label}
      </div>
      <p className="text-sm font-bold mt-1 truncate">{value}</p>
    </div>
  );
}

function ReadField({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Activity;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">
          {label}
        </p>
        <p className="font-medium text-foreground truncate">{value || "—"}</p>
      </div>
    </div>
  );
}

function FormField({
  label,
  full,
  children,
}: {
  label: string;
  full?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-1", full && "md:col-span-2")}>
      <Label className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">
        {label}
      </Label>
      {children}
    </div>
  );
}