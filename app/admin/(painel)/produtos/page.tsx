import type { Metadata } from 'next';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import type { Category, Product } from '@/lib/types';
import { ProductManager } from '@/components/admin/ProductManager';

export const metadata: Metadata = {
  title: 'Produtos — Admin Jaraqui',
  robots: { index: false, follow: false },
};

export default async function ProdutosPage() {
  const supabase = await createClient();

  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase.from('categories').select('*').order('sort_order'),
    supabase.from('products').select('*').order('sort_order'),
  ]);

  const cats = (categories ?? []) as Category[];
  const prods = (products ?? []) as Product[];

  return (
    <div>
      <Link
        href="/admin"
        className="text-sm text-urucum underline-offset-4 hover:underline"
      >
        ← Painel
      </Link>

      <div className="mb-8 mt-4 flex items-center justify-between gap-4">
        <h1 className="font-display text-3xl text-ink">Produtos</h1>
        {cats.length > 0 && (
          <Link
            href="/admin/produtos/novo"
            className="rounded-full bg-river px-5 py-2.5 text-sm text-paper transition-opacity hover:opacity-90"
          >
            Novo produto
          </Link>
        )}
      </div>

      {cats.length === 0 ? (
        <p className="text-muted">
          Crie ao menos uma{' '}
          <Link href="/admin/categorias" className="text-urucum hover:underline">
            categoria
          </Link>{' '}
          antes de cadastrar produtos.
        </p>
      ) : prods.length === 0 ? (
        <p className="text-muted">Nenhum produto cadastrado ainda.</p>
      ) : (
        <ProductManager categories={cats} products={prods} />
      )}
    </div>
  );
}
