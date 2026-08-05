# Jaraqui — Cozinha Amazônica

Site completo de um restaurante de culinária amazônica em Manaus.
Cardápio digital com busca, filtros, carrinho e envio do pedido pelo WhatsApp,
mais uma área administrativa protegida para gerenciar o cardápio.

Projeto de portfólio, pensado também para servir de modelo reutilizável para
pequenos e médios estabelecimentos.

> Todo o conteúdo (restaurante, endereço, pratos, contatos) é fictício.

## Sumário

- [Sobre o projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Stack](#stack)
- [Arquitetura](#arquitetura)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Rodando localmente](#rodando-localmente)
- [Configuração do Supabase](#configuração-do-supabase)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Deploy na Vercel](#deploy-na-vercel)
- [Área administrativa](#área-administrativa)
- [Decisões de arquitetura](#decisões-de-arquitetura)
- [Próximos passos](#próximos-passos)

## Sobre o projeto

O Jaraqui é, na essência, um **cardápio digital com carrinho e finalização via
WhatsApp** — não um e-commerce com pagamento. O pedido é montado no navegador e
entregue como uma mensagem formatada por um link `wa.me`; o restaurante recebe,
confirma e combina o pagamento por fora. Esse é o padrão real de muitos
estabelecimentos no Brasil.

Existem, portanto, dois produtos convivendo:

- uma **vitrine pública** (marca, catálogo, carrinho, handoff pro WhatsApp),
  majoritariamente renderizada no servidor e pensada mobile-first;
- um **mini-CMS administrativo** (autenticado), a única parte que escreve dados.

## Funcionalidades

**Área pública**

- Página inicial com apresentação da marca, pratos em destaque, horário e
  localização.
- Cardápio por categorias, com busca (tolerante a acentos) e filtros por
  categoria e características (vegetariano, vegano, picante).
- Indicação de picância, opções vegetarianas/veganas e alérgenos.
- Estado de "esgotado" para itens indisponíveis.
- Carrinho com quantidades, observação por item, subtotal e persistência
  (localStorage).
- Finalização com escolha de retirada ou entrega, formulário validado,
  forma de pagamento (Pix, dinheiro com troco, cartão), taxa de entrega e
  total, e envio da mensagem formatada pelo WhatsApp.
- Páginas Sobre e Contato (endereço, mapa, horários, contato).
- SEO básico (metadados, Open Graph, `sitemap.xml`, `robots.txt`).
- Layout responsivo e acessível.

**Área administrativa (`/admin`)**

- Autenticação por e-mail/senha (Supabase Auth).
- CRUD de categorias, com reordenação e bloqueio de exclusão quando há produtos.
- CRUD de produtos: nome, descrição, preço, categoria, características,
  alérgenos, destaque, disponibilidade, ordem e **upload de imagem**.
- Alternância rápida de disponibilidade e destaque.

## Stack

- **Next.js (App Router)** + **TypeScript**
- **Tailwind CSS** com design tokens próprios
- **Supabase** — Postgres, Auth e Storage
- **Zustand** (carrinho) e **Zod** (validação)
- Deploy na **Vercel** · gerenciador de pacotes **pnpm**

## Arquitetura

- **Leitura pública** do cardápio e das configurações via Server Components.
- **Escrita** (admin) via **Server Actions**, que rodam no servidor com a
  sessão do administrador.
- **Segurança por RLS**: a chave anônima do Supabase é exposta no cliente (é o
  esperado); quem protege é o Row Level Security — leitura pública do cardápio,
  escrita apenas para usuários autenticados. As rotas `/admin` são protegidas
  pelo middleware e o layout do painel confere a sessão no servidor
  (defesa em profundidade).
- **Pedido**: não é persistido no banco nesta versão; é convertido em mensagem
  de WhatsApp no cliente. O modelo de dados já está pronto para, no futuro,
  ganhar uma tabela `orders` sem retrabalho.
- **Preços** são armazenados em **centavos (inteiro)** para evitar erros de
  ponto flutuante.

### Modelo de dados

- `categories` — nome, slug único, ordem.
- `products` — categoria, nome, descrição, preço (centavos), imagem,
  disponibilidade, destaque, ordem, características e alérgenos.
- `settings` — linha única com nome, WhatsApp, endereço, mapa, horários,
  taxa de entrega, pedido mínimo e moeda (é o que permite reusar o projeto
  trocando só os dados).

## Estrutura de pastas

```
app/
  (público)            page (home), cardapio, sobre, contato, carrinho, finalizar
  admin/
    login/             login do admin
    (painel)/          rotas protegidas: painel, categorias, produtos
  sitemap.ts, robots.ts, layout.tsx, not-found.tsx, error.tsx
components/
  site/                cabeçalho, navegação, rodapé, horários
  menu/                cardápio (browser, linha do prato, selos)
  cart/                carrinho (botão, barra, view)
  checkout/            formulário de finalização
  admin/               login, gerenciadores e formulários do admin
  home/                destaques
lib/
  supabase/            clientes (navegador, servidor, middleware)
  actions/             server actions (categorias, produtos)
  menu.ts, settings.ts, order.ts, hours.ts, format.ts, labels.ts, types.ts, slug.ts
store/
  cart.ts              estado do carrinho (Zustand + persistência)
supabase/
  migrations/          0001_init.sql (schema, RLS, storage) e 0002_seed_menu.sql
middleware.ts          protege /admin e mantém a sessão
```

## Rodando localmente

Pré-requisitos: **Node.js 18.18+ (ou 20+)** e **pnpm** (`corepack enable`).

```bash
pnpm install
cp .env.example .env.local   # preencha as chaves do Supabase
pnpm dev
```

Antes do `pnpm dev`, configure o Supabase (abaixo) e preencha o `.env.local`.
Abra <http://localhost:3000>.

## Configuração do Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Em **SQL Editor**, rode, na ordem:
   - `supabase/migrations/0001_init.sql` — cria tabelas, RLS, bucket de imagens
     e a linha de configurações.
   - `supabase/migrations/0002_seed_menu.sql` — popula o cardápio fictício.
3. Em **Project Settings > API**, copie a URL e a chave `anon` para o
   `.env.local`.
4. Crie o usuário administrador em **Authentication > Users > Add user**
   (marque **Auto Confirm User**).
5. Para receber os pedidos no seu WhatsApp, edite `whatsapp_number` na tabela
   `settings` (formato só com dígitos, ex.: `5592999999999`).

## Variáveis de ambiente

| Variável | Descrição |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave anônima do Supabase |
| `NEXT_PUBLIC_SITE_URL` | URL pública do site (SEO: Open Graph, sitemap, robots) |

## Deploy na Vercel

1. Suba o repositório para o GitHub.
2. Importe o projeto na Vercel (ela detecta o pnpm pelo `pnpm-lock.yaml`).
3. Em **Settings > Environment Variables**, adicione as três variáveis acima
   (use o domínio real em `NEXT_PUBLIC_SITE_URL`).
4. Deploy.

As páginas que leem dados são renderizadas sob demanda (SSR), então o build não
depende de acesso ao banco; as variáveis são usadas em tempo de execução.

## Área administrativa

Acesse `/admin/login` e entre com o usuário criado no Supabase. Sem sessão,
qualquer rota `/admin` redireciona ao login; já autenticado, o login redireciona
ao painel. No painel você gerencia categorias e produtos; as alterações
refletem no cardápio público. Para sair, use o botão **Sair**.

## Decisões de arquitetura

As principais decisões e seus porquês estão em
[`docs/DECISOES.md`](docs/DECISOES.md) — cardápio editorial, pedido via
WhatsApp, segurança por RLS, Server Actions, upload de imagem no cliente, entre
outras.

## Próximos passos

- Exibir as imagens dos produtos no cardápio público (miniatura ou tela de
  detalhe).
- Migrar as leituras públicas para um cliente sem cookies e usar cache/ISR,
  revalidando quando o admin editar.
- Persistir pedidos numa tabela `orders` e um painel de acompanhamento.
- Limpeza da imagem anterior ao trocar a foto de um produto.
