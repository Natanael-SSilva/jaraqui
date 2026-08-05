'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { Allergen } from '@/lib/types';

export type ActionResult = { ok: boolean; error?: string };

export type ProductInput = {
  name: string;
  description: string;
  priceCents: number;
  category_id: string;
  spicy: boolean;
  vegetarian: boolean;
  vegan: boolean;
  allergens: Allergen[];
  is_featured: boolean;
  is_available: boolean;
  image_url: string | null;
};

async function requireClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Não autenticado');
  return supabase;
}

function revalidateMenu() {
  revalidatePath('/admin/produtos');
  revalidatePath('/cardapio');
  revalidatePath('/');
}

function validate(input: ProductInput): string | null {
  if (input.name.trim().length < 2) return 'Informe o nome do produto.';
  if (!input.category_id) return 'Selecione a categoria.';
  if (!Number.isFinite(input.priceCents) || input.priceCents < 0)
    return 'Preço inválido.';
  return null;
}

function storagePathFromUrl(url: string | null): string | null {
  if (!url) return null;
  const marker = '/product-images/';
  const i = url.indexOf(marker);
  return i === -1 ? null : url.slice(i + marker.length);
}

export async function createProduct(input: ProductInput): Promise<ActionResult> {
  const invalid = validate(input);
  if (invalid) return { ok: false, error: invalid };

  const supabase = await requireClient();

  const { data: last } = await supabase
    .from('products')
    .select('sort_order')
    .eq('category_id', input.category_id)
    .order('sort_order', { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextOrder = (last?.sort_order ?? 0) + 1;

  const { error } = await supabase.from('products').insert({
    name: input.name.trim(),
    description: input.description.trim(),
    price_cents: input.priceCents,
    category_id: input.category_id,
    spicy: input.spicy,
    vegetarian: input.vegetarian,
    vegan: input.vegan,
    allergens: input.allergens,
    is_featured: input.is_featured,
    is_available: input.is_available,
    image_url: input.image_url,
    sort_order: nextOrder,
  });

  if (error) return { ok: false, error: 'Não foi possível criar o produto.' };

  revalidateMenu();
  return { ok: true };
}

export async function updateProduct(
  id: string,
  input: ProductInput,
): Promise<ActionResult> {
  const invalid = validate(input);
  if (invalid) return { ok: false, error: invalid };

  const supabase = await requireClient();

  const { error } = await supabase
    .from('products')
    .update({
      name: input.name.trim(),
      description: input.description.trim(),
      price_cents: input.priceCents,
      category_id: input.category_id,
      spicy: input.spicy,
      vegetarian: input.vegetarian,
      vegan: input.vegan,
      allergens: input.allergens,
      is_featured: input.is_featured,
      is_available: input.is_available,
      image_url: input.image_url,
    })
    .eq('id', id);

  if (error) return { ok: false, error: 'Não foi possível salvar o produto.' };

  revalidateMenu();
  return { ok: true };
}

export async function deleteProduct(
  id: string,
  imageUrl: string | null,
): Promise<ActionResult> {
  const supabase = await requireClient();

  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) return { ok: false, error: 'Não foi possível excluir o produto.' };

  // Limpeza best-effort da imagem no Storage.
  const path = storagePathFromUrl(imageUrl);
  if (path) {
    await supabase.storage.from('product-images').remove([path]);
  }

  revalidateMenu();
  return { ok: true };
}

export async function setProductAvailability(
  id: string,
  value: boolean,
): Promise<ActionResult> {
  const supabase = await requireClient();
  const { error } = await supabase
    .from('products')
    .update({ is_available: value })
    .eq('id', id);
  if (error) return { ok: false, error: 'Não foi possível atualizar.' };
  revalidateMenu();
  return { ok: true };
}

export async function setProductFeatured(
  id: string,
  value: boolean,
): Promise<ActionResult> {
  const supabase = await requireClient();
  const { error } = await supabase
    .from('products')
    .update({ is_featured: value })
    .eq('id', id);
  if (error) return { ok: false, error: 'Não foi possível atualizar.' };
  revalidateMenu();
  return { ok: true };
}

export async function reorderProducts(
  orderedIds: string[],
): Promise<ActionResult> {
  const supabase = await requireClient();
  for (let i = 0; i < orderedIds.length; i++) {
    const { error } = await supabase
      .from('products')
      .update({ sort_order: i })
      .eq('id', orderedIds[i]);
    if (error) return { ok: false, error: 'Não foi possível reordenar.' };
  }
  revalidateMenu();
  return { ok: true };
}
