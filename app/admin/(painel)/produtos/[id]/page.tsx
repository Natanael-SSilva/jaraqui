import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Category, Product } from '@/lib/types';
import { ProductForm } from '@/components/admin/ProductForm';

export const metadata: Metadata = {
  title: 'Editar produto — Admin Jaraqui',
  robots: { index: false, follow: false },
};

export default async function EditarProdutoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: categories }, { data: product }] = await Promise.all([
    supabase.from('categories').select('*').order('sort_order'),
    supabase.from('products').select('*').eq('id', id).maybeSingle(),
  ]);

  if (!product) notFound();

  return (
    <div>
      <Link
        href="/admin/produtos"
        className="text-sm text-urucum underline-offset-4 hover:underline"
      >
        ← Produtos
      </Link>
      <h1 className="mb-8 mt-4 font-display text-3xl text-ink">
        Editar produto
      </h1>
      <ProductForm
        categories={(categories ?? []) as Category[]}
        product={product as Product}
      />
    </div>
  );
}
