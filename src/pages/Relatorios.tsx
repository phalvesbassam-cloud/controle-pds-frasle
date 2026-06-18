import { useFilteredPDs } from "@/hooks/useFilteredPDs";
import { LoadingState, ErrorState } from "@/components/StateMessage";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileSpreadsheet, FileText } from "lucide-react";
import type { PD } from "@/types/pd";
import { formatDate } from "@/lib/format";

function toCSV(rows: PD[]): string {
  const headers = [
    "PD", "Código", "Linha", "Aplicação", "Fornecedor",
    "Data Início", "Data Conclusão", "Nº Informativo",
    "Etapa", "Status", "Lançamento", "Dias em aberto", "Observações",
  ];
  const esc = (v: string) => `"${(v ?? "").replace(/"/g, '""')}"`;
  const lines = [headers.map(esc).join(";")];
  for (const p of rows) {
    lines.push([
      p.pd, p.codigo, p.linha, p.aplicacao, p.fornecedor,
      formatDate(p.dataInicio), formatDate(p.dataConclusao), p.numeroInformativo,
      p.etapa, p.status, formatDate(p.lancamento), String(p.diasEmAberto), p.observacoes,
    ].map(esc).join(";"));
  }
  return lines.join("\n");
}

function download(filename: string, content: string, mime: string) {
  const blob = new Blob(["\uFEFF" + content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function toExcelXML(rows: PD[]): string {
  // SpreadsheetML 2003 — abre direto no Excel sem dependência extra
  const headers = [
    "PD", "Código", "Linha", "Aplicação", "Fornecedor",
    "Data Início", "Data Conclusão", "Nº Informativo",
    "Etapa", "Status", "Lançamento", "Dias em aberto", "Observações",
  ];
  const esc = (s: string) =>
    String(s ?? "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const cell = (v: string) => `<Cell><Data ss:Type="String">${esc(v)}</Data></Cell>`;
  const row = (cells: string[]) => `<Row>${cells.map(cell).join("")}</Row>`;
  const body = [headers, ...rows.map((p) => [
    p.pd, p.codigo, p.linha, p.aplicacao, p.fornecedor,
    formatDate(p.dataInicio), formatDate(p.dataConclusao), p.numeroInformativo,
    p.etapa, p.status, formatDate(p.lancamento), String(p.diasEmAberto), p.observacoes,
  ])].map(row).join("");
  return `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Worksheet ss:Name="PDs"><Table>${body}</Table></Worksheet>
</Workbook>`;
}

export function Relatorios() {
  const { data, isLoading, error } = useFilteredPDs();
  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState error={error} />;
  const pds = data ?? [];

  const reports = [
    {
      title: "PDs em andamento",
      desc: "Todos os PDs com status diferente de Concluído/Cancelado.",
      rows: pds.filter((p) => !/conclu/i.test(p.etapa) && !/cancel/i.test(p.status)),
    },
    {
      title: "PDs concluídos",
      desc: "PDs finalizados com etapa Concluído.",
      rows: pds.filter((p) => /conclu/i.test(p.etapa)),
    },
    {
      title: "PDs atrasados (+60 dias)",
      desc: "PDs ativos com mais de 60 dias em aberto.",
      rows: pds.filter((p) => p.diasEmAberto > 60 && !/conclu/i.test(p.etapa) && !/cancel/i.test(p.status)),
    },
    {
      title: "PDs por fornecedor",
      desc: "Listagem completa agrupada por fornecedor.",
      rows: [...pds].sort((a, b) => a.fornecedor.localeCompare(b.fornecedor)),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reports.map((r) => (
          <Card key={r.title} className="p-5">
            <div className="flex items-start gap-3">
              <div className="rounded-md bg-primary/10 p-2 text-primary">
                <FileText className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold">{r.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">{r.desc}</p>
                <p className="text-xs mt-2">
                  <strong className="font-mono">{r.rows.length}</strong> registros
                </p>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  download(
                    `${r.title.replace(/\s+/g, "_")}.csv`,
                    toCSV(r.rows),
                    "text/csv;charset=utf-8",
                  )
                }
              >
                <Download className="h-3.5 w-3.5 mr-1" /> CSV
              </Button>
              <Button
                size="sm"
                onClick={() =>
                  download(
                    `${r.title.replace(/\s+/g, "_")}.xls`,
                    toExcelXML(r.rows),
                    "application/vnd.ms-excel",
                  )
                }
              >
                <FileSpreadsheet className="h-3.5 w-3.5 mr-1" /> Excel
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}