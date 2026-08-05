import { createClient } from '@/lib/supabase/server';
import type { Category, Product } from '@/lib/types';

/**
 * Busca o cardápio completo do Supabase: categorias e produtos, cada um
 * já ordenado por sort_order. O agrupamento por categoria fica a cargo
 * da camada de apresentação.
 */
export async function getMenu(): Promise<{
  categories: Category[];
  products: Product[];
}> {
  const supabase = await createClient();

  const [categoriesResult, productsResult] = await Promise.all([
    supabase.from('categories').select('*').order('sort_order'),
    supabase.from('products').select('*').order('sort_order'),
  ]);

  if (categoriesResult.error) throw new Error(categoriesResult.error.message);
  if (productsResult.error) throw new Error(productsResult.error.message);

  return {
    categories: (categoriesResult.data ?? []) as Category[],
    products: (productsResult.data ?? []) as Product[],
  };
}

/** Produtos em destaque e disponíveis, para a página inicial. */
export async function getFeaturedProducts(limit = 6): Promise<Product[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_featured', true)
    .eq('is_available', true)
    .order('sort_order')
    .limit(limit);

  if (error) throw new Error(error.message);
  return (data ?? []) as Product[];
}
