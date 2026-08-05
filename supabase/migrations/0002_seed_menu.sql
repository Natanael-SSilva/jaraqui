-- =====================================================================
-- Jaraqui — Cozinha Amazônica
-- Migration 0002: seed do cardápio (dados fictícios)
-- Rode no SQL Editor do Supabase, uma vez, depois da 0001_init.sql.
-- É seguro rodar novamente: não duplica (guarda por nome e por slug).
-- =====================================================================

begin;

-- Categorias -----------------------------------------------------------
insert into public.categories (name, slug, sort_order) values
  ('Entradas',      'entradas',      1),
  ('Peixes do rio', 'peixes-do-rio', 2),
  ('Da floresta',   'da-floresta',   3),
  ('Caboquinhos',   'caboquinhos',   4),
  ('Sobremesas',    'sobremesas',    5),
  ('Bebidas',       'bebidas',       6)
on conflict (slug) do nothing;

-- Produtos -------------------------------------------------------------
insert into public.products
  (category_id, name, description, price_cents,
   is_available, is_featured, sort_order,
   spicy, vegetarian, vegan, allergens)
select
  c.id, v.name, v.description, v.price_cents,
  v.is_available, v.is_featured, v.sort_order,
  v.spicy, v.vegetarian, v.vegan, v.allergens
from (values
  -- cat_slug, name, description, price_cents, is_available, is_featured, sort_order, spicy, vegetarian, vegan, allergens

  -- Entradas
  ('entradas', 'Tacacá',
   'Tucupi quente, goma de tapioca, jambu e camarão seco, servido na cuia.',
   3200, true, true, 1, true, false, false, '{crustaceos}'::text[]),

  ('entradas', 'Bolinho de pirarucu',
   'Seis bolinhos crocantes de pirarucu desfiado com toque de cheiro-verde.',
   3400, true, false, 2, false, false, false, '{peixe,gluten}'::text[]),

  ('entradas', 'Caldinho de tambaqui',
   'Caldo encorpado de tambaqui com leve perfume de chicória do Pará.',
   2800, true, false, 3, false, false, false, '{peixe}'::text[]),

  ('entradas', 'Macaxeira frita com geleia de pimenta',
   'Macaxeira frita na hora com geleia agridoce de pimenta amazônica.',
   2200, true, false, 4, false, true, true, '{}'::text[]),

  -- Peixes do rio
  ('peixes-do-rio', 'Costela de tambaqui na brasa',
   'Costela de tambaqui assada na brasa, macia por dentro e dourada por fora.',
   8900, true, true, 1, false, false, false, '{peixe}'::text[]),

  ('peixes-do-rio', 'Jaraqui frito com açaí',
   'O prato da casa: jaraqui frito na crocância, com açaí puro e farinha d''água.',
   5800, true, true, 2, false, false, false, '{peixe}'::text[]),

  ('peixes-do-rio', 'Pirarucu de casaca',
   'Camadas de pirarucu desfiado, banana-da-terra, farofa e queijo gratinado.',
   9200, true, true, 3, false, false, false, '{peixe,lactose}'::text[]),

  ('peixes-do-rio', 'Caldeirada de tucunaré',
   'Tucunaré cozido no tucupi com legumes da região e pimentões.',
   7800, true, false, 4, false, false, false, '{peixe}'::text[]),

  ('peixes-do-rio', 'Moqueca de filhote',
   'Posta de filhote em caldo de tucupi, tomate e coentro, no tacho de barro.',
   9600, false, false, 5, false, false, false, '{peixe}'::text[]),

  -- Da floresta
  ('da-floresta', 'Costelinha no tucupi',
   'Costelinha suína cozida lentamente no tucupi, com arroz e jambu.',
   7400, true, false, 1, false, false, false, '{}'::text[]),

  ('da-floresta', 'Frango no tucupi com jambu',
   'Frango caipira no tucupi com jambu e um toque de pimenta.',
   6200, true, false, 2, true, false, false, '{}'::text[]),

  ('da-floresta', 'Escondidinho de carne seca com macaxeira',
   'Purê de macaxeira sobre carne seca desfiada, gratinado no forno.',
   5600, true, false, 3, false, false, false, '{lactose}'::text[]),

  ('da-floresta', 'Escondidinho de banana da terra e pupunha',
   'Versão vegetariana com banana-da-terra e pupunha, gratinada com queijo coalho.',
   4800, true, false, 4, false, true, false, '{lactose}'::text[]),

  -- Caboquinhos
  ('caboquinhos', 'X-Caboquinho',
   'O sanduíche manauara: pão, tucumã, queijo coalho e banana frita.',
   2600, true, true, 1, false, true, false, '{gluten,lactose}'::text[]),

  ('caboquinhos', 'Tapioca de tucumã e queijo coalho',
   'Tapioca fininha recheada com tucumã e queijo coalho grelhado.',
   2200, true, false, 2, false, true, false, '{lactose}'::text[]),

  -- Sobremesas
  ('sobremesas', 'Mousse de açaí com castanha',
   'Mousse cremoso de açaí puro com farofa de castanha-do-pará.',
   2200, true, true, 1, false, true, false, '{castanhas,lactose}'::text[]),

  ('sobremesas', 'Cocada de cupuaçu',
   'Cocada cremosa de cupuaçu, doce na medida e levemente ácida.',
   1800, true, false, 2, false, true, false, '{lactose}'::text[]),

  ('sobremesas', 'Sorvete artesanal',
   'Sorvete artesanal de frutas da região: bacuri, graviola ou taperebá.',
   1600, true, false, 3, false, true, false, '{lactose}'::text[]),

  -- Bebidas
  ('bebidas', 'Suco de açaí puro',
   'Açaí batido puro, sem açúcar, na tigela ou no copo.',
   1600, true, false, 1, false, true, true, '{}'::text[]),

  ('bebidas', 'Suco de cupuaçu',
   'Suco natural de cupuaçu, encorpado e refrescante.',
   1400, true, false, 2, false, true, true, '{}'::text[]),

  ('bebidas', 'Suco de taperebá',
   'Suco natural de taperebá (cajá), doce e ácido na medida.',
   1400, true, false, 3, false, true, true, '{}'::text[]),

  ('bebidas', 'Guaraná Baré',
   'Refrigerante regional de guaraná, geladíssimo.',
   800, true, false, 4, false, false, false, '{}'::text[]),

  ('bebidas', 'Água',
   'Água mineral, com ou sem gás.',
   500, true, false, 5, false, false, false, '{}'::text[])
) as v(cat_slug, name, description, price_cents,
       is_available, is_featured, sort_order,
       spicy, vegetarian, vegan, allergens)
join public.categories c on c.slug = v.cat_slug
where not exists (
  select 1 from public.products p where p.name = v.name
);

commit;
