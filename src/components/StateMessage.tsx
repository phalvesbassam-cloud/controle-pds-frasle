import { AlertCircle, Loader2 } from "lucide-react";

export function LoadingState({ message = "Carregando dados da planilha..." }: { message?: string }) {
  return (
    <div className="flex items-center justify-center py-16 text-muted-foreground gap-2">
      <Loader2 className="h-4 w-4 animate-spin" />
      <span className="text-sm">{message}</span>
    </div>
  );
}

export function ErrorState({ error }: { error: unknown }) {
  const msg = error instanceof Error ? error.message : String(error);
  return (
    <div className="flex items-start gap-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
      <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
      <div>
        <p className="font-semibold">Erro ao carregar dados</p>
        <p className="text-red-700 mt-1">{msg}</p>
        <p className="mt-2 text-xs text-red-600">
          Verifique se a planilha do Google Sheets está acessível publicamente (permissão "qualquer
          pessoa com o link") e tente novamente.
        </p>
      </div>
    </div>
  );
}