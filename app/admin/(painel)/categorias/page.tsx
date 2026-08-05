import type { Metadata } from 'next';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import type { Category } from '@/lib/types';
import { NewCategoryForm } from '@/components/admin/NewCategoryForm';
import { CategoryManager } from '@/components/admin/CategoryManager';

export const metadata: Metadata = {
  title: 'Categorias — Admin Jaraqui',
  robots: { index: false, follow: false },
};

export default async function CategoriasPage() {
  const supabase = await createClient();

  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase.from('categories').select('*').order('sort_order'),
    supabase.from('products').select('id, category_id'),
  ]);

  const counts: Record<string, number> = {};
  for (const p of products ?? []) {
    counts[p.category_id] = (counts[p.category_id] ?? 0) + 1;
  }

  const rows = ((categories ?? []) as Category[]).map((c) => ({
    ...c,
    productCount: counts[c.id] ?? 0,
  }));

  return (
    <div>
      <Link
        href="/admin"
        className="text-sm text-urucum underline-offset-4 hover:underline"
      >
        ← Painel
      </Link>

      <h1 className="mb-6 mt-4 font-display text-3xl text-ink">Categorias</h1>

      <div className="mb-8 max-w-lg">
        <NewCategoryForm />
      </div>

      <CategoryManager categories={rows} />
    </div>
  );
}
