import type { PD } from "@/types/pd";

// Public Google Sheets ID — read-only via gviz JSON endpoint (no auth required).
// Para alterar a planilha de origem, basta atualizar este ID ou definir VITE_SHEET_ID.
export const SHEET_ID =
  (import.meta.env.VITE_SHEET_ID as string | undefined) ||
  "1UEY66etC7dbMoLSPDjX37L6sV-6bQKpBqH9QZu635Xo";

function gvizUrl(sheetId: string, sheetName?: string) {
  const params = new URLSearchParams();

  if (sheetName) {
    params.set("sheet", sheetName);
  }

  params.set("tqx", "out:json");
  params.set("headers", "0");
  params.set("_", String(Date.now()));

  return `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?${params.toString()}`;
}

interface GvizCell {
  v: unknown;
  f?: string;
}
interface GvizRow {
  c: (GvizCell | null)[];
}
interface GvizTable {
  rows: GvizRow[];
  cols: { id: string; label: string; type: string }[];
}

async function fetchGviz(sheetId: string, sheetName?: string): Promise<GvizTable> {
  const res = await fetch(gvizUrl(sheetId, sheetName), { cache: "no-store" });
  if (!res.ok) throw new Error(`Falha ao buscar planilha (${res.status})`);
  const text = await res.text();
  // Response is wrapped: /*O_o*/\ngoogle.visualization.Query.setResponse({...});
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end < 0) throw new Error("Resposta inválida do Google Sheets");
  const json = JSON.parse(text.slice(start, end + 1));
  return json.table as GvizTable;
}

function parseDate(cell: GvizCell | null): string | null {
  if (!cell || cell.v == null) return null;
  const v = cell.v;
  if (typeof v === "string") {
    // Format: "Date(2024,4,20)" — month is 0-indexed
    const m = /^Date\((\d+),(\d+),(\d+)/.exec(v);
    if (m) {
      const d = new Date(Number(m[1]), Number(m[2]), Number(m[3]));
      return d.toISOString();
    }
    if (cell.f) {
      const d = new Date(cell.f);
      if (!isNaN(d.getTime())) return d.toISOString();
    }
  }
  return null;
}

function txt(cell: GvizCell | null): string {
  if (!cell || cell.v == null) return "";
  if (cell.f) return cell.f;
  return String(cell.v);
}

function daysSince(iso: string | null): number {
  if (!iso) return 0;
  const d = new Date(iso).getTime();
  if (isNaN(d)) return 0;
  return Math.max(0, Math.floor((Date.now() - d) / (1000 * 60 * 60 * 24)));
}

/**
 * Lê a planilha do Google Sheets e retorna lista normalizada de PDs.
 * A planilha pode possuir múltiplas abas anuais — passe-as em `sheets`.
 */
export async function fetchPDs(): Promise<PD[]> {
const abas = [
  { nome: "Controle 2024", ano: 2024 },
  { nome: "Controle 2025", ano: 2025 },
  { nome: "Controle 2026", ano: 2026 },
];

  const results: PD[] = [];

  for (const aba of abas) {
    let table: GvizTable;

    try {
      table = await fetchGviz(SHEET_ID, aba.nome);
    } catch (e) {
      console.warn(`Erro ao ler aba ${aba.nome}`, e);
      continue;
    }

    const dataRows = table.rows.slice(3);

    for (const row of dataRows) {
      const c = row.c;

      const pd = txt(c[0]);

      if (!pd || !/^PD/i.test(pd)) continue;

      const codigo = txt(c[2]);
      const dataInicio = parseDate(c[5]);
      const dataConclusao = parseDate(c[6]);
      const lancamento = parseDate(c[10]);

      const etapa = txt(c[8]) || "—";
      const status = txt(c[9]) || "—";

      const isConcluido =
        /conclu/i.test(status) ||
        /conclu/i.test(etapa);

      const lastUpdate =
        lancamento || dataConclusao || dataInicio;

      results.push({
        id: `${aba.ano}-${pd}-${codigo}-${results.length}`,
        pd,
        linha: txt(c[1]),
        codigo,
        aplicacao: txt(c[3]),
        fornecedor: txt(c[4]),
        dataInicio,
        dataConclusao,
        numeroInformativo: txt(c[7]),
        etapa,
        status,
        lancamento,
        observacoes: txt(c[11]),

        // FORÇA O ANO DA ABA
        ano: aba.ano,

        diasEmAberto: isConcluido
          ? 0
          : daysSince(dataInicio),

        diasSemAtualizacao:
          daysSince(lastUpdate),
      });
    }
  }

  return results;
}