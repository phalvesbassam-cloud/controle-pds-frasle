# Controle de PDs — Engenharia Frasle Mobility

Sistema web corporativo para controle e acompanhamento de Projetos de Desenvolvimento (PDs),
integrado em tempo real com a planilha Google Sheets da Engenharia.

## Stack
- React 19 + TypeScript
- TanStack Router / Start + Vite 7
- Tailwind CSS v4
- React Query
- Recharts
- Persistência local de edições via `localStorage`

## Como rodar localmente (VS Code)
```bash
npm install
npm run dev      # ambiente de desenvolvimento
npm run build    # build de produção
npm run preview  # pré-visualizar build
```

## Variáveis de ambiente
Crie um arquivo `.env` baseado em `.env.example`:
```
VITE_SHEET_ID=seu_id_de_planilha
```
> O ID atual é o da planilha oficial da Engenharia (modo leitura pública).

## Deploy no Netlify
1. Suba o projeto no GitHub.
2. No Netlify, conecte o repositório.
3. Configurações já estão em `netlify.toml`:
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Fallback SPA (`/* -> /index.html 200`) configurado.
4. (Opcional) Defina `VITE_SHEET_ID` nas variáveis de ambiente do site.

## Estrutura
- `src/routes/` — rotas (TanStack Router, arquivo `__root.tsx` e `index.tsx`)
- `src/pages/` — telas: Dashboard, PDList, Kanban, Relatórios
- `src/components/` — AppShell, filtros globais, modal de detalhes, UI (shadcn)
- `src/services/sheets.ts` — integração com Google Sheets via endpoint `gviz`
- `src/hooks/usePDs.ts` — fetch + cache (React Query)
- `src/contexts/FiltersContext.tsx` — filtros globais
- `src/lib/overrides.ts` — edições locais persistidas em `localStorage`

## Integração com Google Sheets
A leitura é feita diretamente via URL pública `gviz/tq?...` para cada aba (ano).
Não há backend nem chaves secretas: basta manter a planilha como "qualquer pessoa com o link pode visualizar".

Botão **Atualizar dados** na barra superior força refetch; refetch automático ao reabrir a aba.

## Sem dependências do Lovable
O projeto **não usa** SDKs proprietários da plataforma Lovable. Pode ser aberto direto no
VS Code, versionado no GitHub e publicado no Netlify ou em qualquer host estático que
suporte SPA fallback.
