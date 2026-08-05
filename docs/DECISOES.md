# Decisões de arquitetura

Registro curto das principais decisões do projeto e seus porquês. A ideia é
mostrar o raciocínio, não só o resultado.

## 1. Cardápio como menu editorial, não cards com foto

**Decisão:** o cardápio público é uma lista tipográfica (nome, preço, descrição,
selos), no estilo de um menu impresso.

**Porquê:** o briefing pedia para evitar "cards genéricos" e aparência de
template. Um menu editorial tem mais personalidade, funciona muito bem no mobile
e não depende de todas as fotos existirem. As imagens ficam armazenadas e podem
ser exibidas no futuro (miniatura ou tela de detalhe) sem retrabalho.

## 2. Pedido via WhatsApp, sem pagamento

**Decisão:** o pedido é montado no cliente e enviado como mensagem formatada por
um link `wa.me`. Não há gateway de pagamento.

**Porquê:** é o fluxo real de muitos restaurantes no Brasil e mantém a v1 enxuta
e sem credenciais sensíveis. O backend existe para o cardápio e a autenticação,
não para o checkout.

## 3. Preços em centavos (inteiro)

**Decisão:** `price_cents` é um inteiro; a formatação para `R$` acontece só na
exibição.

**Porquê:** evita erros de ponto flutuante em somas de carrinho e total.

## 4. Segurança por RLS + chave anônima

**Decisão:** o cliente usa a chave anônima do Supabase; a proteção real vem das
políticas de Row Level Security (leitura pública, escrita só autenticada). O
bucket de imagens é público para leitura e autenticado para escrita.

**Porquê:** expor a chave anônima é o modelo esperado do Supabase. Concentrar a
autorização no banco (RLS) é mais seguro do que confiar em checagens só no
cliente.

## 5. Escrita via Server Actions

**Decisão:** as operações do admin (CRUD, toggles, reordenação) são Server
Actions.

**Porquê:** rodam no servidor com a sessão do administrador (então o RLS
autoriza), dispensam uma camada de API REST e integram com `revalidatePath`
para atualizar as páginas afetadas.

## 6. Upload de imagem no cliente

**Decisão:** o upload vai direto do navegador (cliente autenticado) para o
Storage; a Server Action recebe apenas a URL pública.

**Porquê:** evita o limite de tamanho do corpo das Server Actions e deixa o
envio mais rápido. Contrapartida: ao trocar a imagem, a anterior fica órfã no
bucket (removida apenas na exclusão do produto).

## 7. Proteção do admin em duas camadas

**Decisão:** o middleware barra as rotas `/admin` e redireciona; além disso, o
layout do painel confere a sessão no servidor.

**Porquê:** defesa em profundidade — não se depende de uma única checagem, e o
painel não é acessível manipulando apenas o cliente.

## 8. Vegano implica vegetariano

**Decisão:** todo prato vegano também é marcado como vegetariano (no seed e no
formulário do admin, que liga "vegetariano" ao marcar "vegano").

**Porquê:** mantém o filtro coerente — o filtro "vegetariano" naturalmente
inclui os veganos —, enquanto o selo exibido mostra "Vegano" quando for o caso.

## 9. SSR dinâmico nas páginas públicas

**Decisão:** as páginas que leem dados são renderizadas sob demanda (SSR
dinâmico), em vez de estáticas/ISR.

**Porquê:** o cliente Supabase usado nas leituras depende de cookies, o que
torna as páginas dinâmicas. SSR entrega HTML completo (bom para SEO) e o build
não depende de acesso ao banco. A otimização futura é usar um cliente sem
cookies para as leituras públicas e habilitar cache/ISR, revalidando quando o
admin editar o cardápio.

## 10. Tokens de cor em canais RGB

**Decisão:** as cores são definidas como canais RGB em variáveis CSS e mapeadas
no Tailwind como `rgb(var(--cor) / <alpha-value>)`.

**Porquê:** permite usar os modificadores de opacidade do Tailwind
(ex.: `text-paper/70`) com os tokens da marca. A paleta é dominada pelo
verde-rio, com papel quente para leitura e urucum como único acento — uma
identidade amazônica que foge do visual "creme + serifa + terracota".
