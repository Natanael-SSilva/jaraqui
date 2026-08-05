'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/slug';

export type ActionResult = { ok: boolean; error?: string };

async function requireClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Não autenticado');
  return supabase;
}

function revalidateMenu() {
  revalidatePath('/admin/categorias');
  revalidatePath('/cardapio');
  revalidatePath('/');
}

export async function createCategory(name: string): Promise<ActionResult> {
  const clean = name.trim();
  if (clean.length < 2) return { ok: false, error: 'Informe um nome válido.' };

  const supabase = await requireClient();

  const { data: last } = await supabase
    .from('categories')
    .select('sort_order')
    .order('sort_order', { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextOrder = (last?.sort_order ?? 0) + 1;

  const { error } = await supabase
    .from('categories')
    .insert({ name: clean, slug: slugify(clean), sort_order: nextOrder });

  if (error) {
    if (error.code === '23505')
      return { ok: false, error: 'Já existe uma categoria com esse nome.' };
    return { ok: false, error: 'Não foi possível criar a categoria.' };
  }

  revalidateMenu();
  return { ok: true };
}

export async function updateCategory(
  id: string,
  name: string,
): Promise<ActionResult> {
  const clean = name.trim();
  if (clean.length < 2) return { ok: false, error: 'Informe um nome válido.' };

  const supabase = await requireClient();
  const { error } = await supabase
    .from('categories')
    .update({ name: clean, slug: slugify(clean) })
    .eq('id', id);

  if (error) {
    if (error.code === '23505')
      return { ok: false, error: 'Já existe uma categoria com esse nome.' };
    return { ok: false, error: 'Não foi possível salvar.' };
  }

  revalidateMenu();
  return { ok: true };
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  const supabase = await requireClient();

  const { count, error: countError } = await supabase
    .from('products')
    .select('id', { count: 'exact', head: true })
    .eq('category_id', id);

  if (countError)
    return { ok: false, error: 'Não foi possível verificar os produtos.' };

  if ((count ?? 0) > 0) {
    return {
      ok: false,
      error: `Há ${count} produto(s) nesta categoria. Mova ou exclua-os antes de excluí-la.`,
    };
  }

  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) return { ok: false, error: 'Não foi possível excluir.' };

  revalidateMenu();
  return { ok: true };
}

export async function reorderCategories(
  orderedIds: string[],
): Promise<ActionResult> {
  const supabase = await requireClient();

  for (let i = 0; i < orderedIds.length; i++) {
    const { error } = await supabase
      .from('categories')
      .update({ sort_order: i })
      .eq('id', orderedIds[i]);
    if (error) return { ok: false, error: 'Não foi possível reordenar.' };
  }

  revalidateMenu();
  return { ok: true };
}
