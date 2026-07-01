# Notas de migração para fora do Lovable

## O que já foi ajustado neste export

1. **`vite.config.ts`** — reescrito sem `@lovable.dev/vite-tanstack-config`.
   Usa os plugins públicos diretamente: `@tanstack/react-start/plugin/vite`,
   `@vitejs/plugin-react`, `@tailwindcss/vite`, `vite-tsconfig-paths`, `nitro/vite`.
   Preset do Nitro definido como `"node-server"` (mais portável — funciona em
   VPS, Docker, Railway, Render). Troque para `"cloudflare-module"` se for para
   Cloudflare; para Vercel/Netlify não precisa de preset (ver comentários no arquivo).

2. **`package.json`** — removida a devDependency `@lovable.dev/vite-tanstack-config`.
   Todos os pacotes que ela embutia (tanstackStart, viteReact, tailwindcss,
   tsConfigPaths, nitro) já estavam listados como dependências diretas, então
   não foi preciso adicionar nada.

3. **Logo (`agencia-ofp-logo.png`)** — trocado o import do esquema proprietário
   do Lovable (`agencia-ofp-logo.png.asset.json`, que resolvia para uma URL
   interna `/__l5e/assets-v1/...`) por um import padrão do Vite
   (`@/assets/agencia-ofp-logo.png`). Isso foi corrigido em dois arquivos:
   `src/components/app-shell.tsx` e `src/routes/analytics-login.tsx`.

   ⚠️ **Ação manual necessária**: coloquei um PNG placeholder (fundo escuro sólido)
   em `src/assets/agencia-ofp-logo.png` só para o import não quebrar. Baixe a
   logo real do editor do Lovable (clique com botão direito na imagem → salvar
   como) e substitua esse arquivo antes do deploy.

4. **Meta tag `twitter:site: "@Lovable"`** removida de `src/routes/__root.tsx`.

## O que ficou inofensivo e não precisa de ação

- `src/lib/lovable-error-reporting.ts` — só chama `window.__lovableEvents`,
  que simplesmente não existe fora do Lovable (vira no-op silencioso). Pode
  deixar ou remover, sem risco.
- `AGENTS.md` (aviso de sync do Lovable) e `bunfig.toml` (lista de exceções
  para pacotes `@lovable.dev/*`) — não afetam build nem runtime fora da
  plataforma.

## O que eu NÃO consegui validar

Este ambiente de sandbox não tem acesso à internet/registro npm, então não
foi possível rodar `npm install` nem `npm run build` para validar 100% as
mudanças. Rode localmente antes do deploy:

```bash
npm install
npm run build
npm run preview   # ou: node .output/server/index.mjs
```

Se aparecer erro de tipos/plugin, o mais provável é uma diferença de versão
entre `nitro`, `@tanstack/react-start` e `@tanstack/router-plugin` — confirme
que as três estão em versões compatíveis (o `package.json` já está com as
mesmas versões que o projeto usava dentro do Lovable, então deve funcionar
como está).

## Passos que ainda faltam (fora do código)

1. **Banco de dados**: migrar do Supabase gerenciado pelo Lovable Cloud
   (projeto `aerzqxynlyognrxbddxe`) para um projeto Supabase próprio. As
   migrations em `supabase/migrations/` já têm todo o schema
   (`plataforma_vendas` + enum `plataforma_kind` + RLS) — é só aplicar com
   `supabase db push` num projeto novo.
2. **`.env`**: depois de criar o novo projeto Supabase, atualizar
   `SUPABASE_URL` / `SUPABASE_PUBLISHABLE_KEY` (e as versões `VITE_*`) para
   apontar para ele.
3. **Usuário de login** (`gestao@agenciaofp.com`): recriar no novo projeto
   Supabase (Authentication → Users → Add user) e resetar a senha uma vez.
4. **Escolher onde hospedar** e ajustar o preset do Nitro conforme a nota no
   `vite.config.ts`.
