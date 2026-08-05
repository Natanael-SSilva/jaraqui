import type { Metadata } from 'next';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import type { Category } from '@/lib/types';
import { ProductForm } from '@/components/admin/ProductForm';

export const metadata: Metadata = {
  title: 'Novo produto — Admin Jaraqui',
  robots: { index: false, follow: false },
};

export default async function NovoProdutoPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order');

  const cats = (categories ?? []) as Category[];

  return (
    <div>
      <Link
        href="/admin/produtos"
        className="text-sm text-urucum underline-offset-4 hover:underline"
      >
        ← Produtos
      </Link>
      <h1 className="mb-8 mt-4 font-display text-3xl text-ink">Novo produto</h1>
      <ProductForm categories={cats} />
    </div>
  );
}
