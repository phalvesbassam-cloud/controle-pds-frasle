export type PDStatus = "Em andamento" | "Aprovado" | "Cancelado" | "Concluído" | string;
export type PDEtapa =
  | "Engenharia Reversa"
  | "Aprovação de desenho"
  | "Homologação"
  | "Lançamento"
  | "Recebimento Primeiro Lote"
  | "Concluído"
  | string;

export interface PD {
  id: string; // composite: PD + codigo
  pd: string;
  linha: string;
  codigo: string;
  aplicacao: string;
  fornecedor: string;
  dataInicio: string | null; // ISO
  dataConclusao: string | null;
  numeroInformativo: string;
  etapa: PDEtapa;
  status: PDStatus;
  lancamento: string | null;
  observacoes: string;
  ano: number | null;
  diasEmAberto: number;
  diasSemAtualizacao: number;
}

export const ETAPAS_KANBAN: PDEtapa[] = [
  "Engenharia Reversa",
  "Aprovação de desenho",
  "Homologação",
  "Lançamento",
  "Recebimento Primeiro Lote",
  "Concluído",
];