'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Category, Product } from '@/lib/types';
import { formatPrice } from '@/lib/format';
import {
  deleteProduct,
  setProductAvailability,
  setProductFeatured,
  reorderProducts,
} from '@/lib/actions/products';

export function ProductManager({
  categories,
  products,
}: {
  categories: Category[];
  products: Product[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (fn: () => Promise<{ ok: boolean; error?: string }>) => {
    setBusy(true);
    setError(null);
    const res = await fn();
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? 'Ocorreu um erro.');
      return;
    }
    router.refresh();
  };

  const move = async (items: Product[], index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const ids = items.map((p) => p.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    await run(() => reorderProducts(ids));
  };

  const del = async (p: Product) => {
    if (!confirm(`Excluir o produto "${p.name}"?`)) return;
    await run(() => deleteProduct(p.id, p.image_url));
  };

  const arrowBtn =
    'flex h-6 w-6 items-center justify-center rounded border border-line text-xs text-ink transition-colors hover:border-river disabled:opacity-30';
  const toggle = (active: boolean) =>
    `rounded-full border px-3 py-1 text-xs transition-colors ${
      active
        ? 'border-river bg-river text-paper'
        : 'border-line text-muted hover:border-river'
    }`;

  return (
    <div>
      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-urucum/40 bg-urucum/5 px-4 py-2 text-sm text-urucum"
        >
          {error}
        </p>
      )}

      {categories.map((cat) => {
        const items = products.filter((p) => p.category_id === cat.id);
        if (items.length === 0) return null;
        return (
          <section key={cat.id} className="mb-10">
            <h2 className="mb-3 font-display text-xl text-river">{cat.name}</h2>
            <ul className="divide-y divide-line">
              {items.map((p, i) => (
                <li
                  key={p.id}
                  className="flex flex-wrap items-center gap-3 py-3"
                >
                  <div className="flex flex-col gap-1">
                    <button
                      type="button"
                      aria-label={`Mover ${p.name} para cima`}
                      disabled={i === 0 || busy}
                      onClick={() => move(items, i, -1)}
                      className={arrowBtn}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      aria-label={`Mover ${p.name} para baixo`}
                      disabled={i === items.length - 1 || busy}
                      onClick={() => move(items, i, 1)}
                      className={arrowBtn}
                    >
                      ↓
                    </button>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="truncate text-ink">{p.name}</span>
                      <span className="shrink-0 text-sm text-muted">
                        {formatPrice(p.price_cents)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      aria-pressed={p.is_available}
                      onClick={() =>
                        run(() => setProductAvailability(p.id, !p.is_available))
                      }
                      disabled={busy}
                      className={toggle(p.is_available)}
                    >
                      {p.is_available ? 'Disponível' : 'Esgotado'}
                    </button>
                    <button
                      type="button"
                      aria-pressed={p.is_featured}
                      onClick={() =>
                        run(() => setProductFeatured(p.id, !p.is_featured))
                      }
                      disabled={busy}
                      className={toggle(p.is_featured)}
                    >
                      Destaque
                    </button>

                    <Link
                      href={`/admin/produtos/${p.id}`}
                      className="text-sm text-ink underline-offset-4 hover:underline"
                    >
                      Editar
                    </Link>
                    <button
                      type="button"
                      onClick={() => del(p)}
                      disabled={busy}
                      className="text-sm text-urucum underline-offset-4 hover:underline disabled:opacity-50"
                    >
                      Excluir
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
