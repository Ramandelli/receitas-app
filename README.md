# App Receitas

Aplicativo Android de receitas com modo cozinha, importação traduzida por IA e
listas de compra vinculadas a cada receita.

## Funcionalidades

- Criação, edição e exploração de receitas com categorias e busca
- **Importação de receita**: cola o texto (em inglês) e a Edge Function traduz
  automaticamente para o português
- **Modo cozinha** em tela cheia com passo a passo e timers
- **Lista de compra gerada** a partir dos ingredientes, consolidando itens repetidos
  entre receitas
- Histórico de receitas criadas e editadas

## Tecnologias

| Camada | Ferramentas |
| --- | --- |
| Front-end | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui |
| Backend | Supabase (banco, autenticação e Edge Functions) |
| IA | Edge Function de tradução com chave via segredo do Supabase |
| Mobile | Capacitor 7 (Android) |

## Como rodar

```sh
npm install
npm run dev      # servidor de desenvolvimento (porta 8080)
npm run build    # build web de produção
npx cap sync     # sincronizar com o projeto Android
```

## Estrutura

```
src/
├── components/     UI compartilhada (cards, formulários, modo cozinha)
├── pages/          receitas, listas de compra, histórico
├── hooks/          estado das receitas e listas
└── lib/            cliente Supabase e utilitários
supabase/
└── functions/      Edge Functions (translate-recipes)
```

> A chave usada pela função de tradução é definida como segredo no Supabase
> (`supabase secrets set`) e não fica versionada no repositório.


## Credenciais

O repositório não inclui nenhuma credencial — **gere as suas** antes de rodar:

### Supabase (banco de dados)

1. Crie um projeto gratuito em [supabase.com](https://supabase.com)
2. Em **Project Settings → API**, copie a *Project URL*, a *anon key* e o *Project ID*
3. Preencha o `.env` na raiz do projeto:

   ```env
   VITE_SUPABASE_PROJECT_ID=SEU_PROJECT_ID
   VITE_SUPABASE_PUBLISHABLE_KEY=SUA_CHAVE_SUPABASE_AQUI
   VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
   ```

4. Aplique as migrations de `supabase/migrations/` no SQL Editor do Supabase

### IA (Edge Function `translate-recipes`)

A chave usada pela função de tradução fica como **segredo do Supabase** (nunca no repositório):

```sh
supabase secrets set AI_API_KEY=sua_chave_aqui
```
