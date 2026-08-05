'use client';

import type { Product } from '@/lib/types';
import { useCartStore } from '@/store/cart';
import { useMounted } from '@/lib/useMounted';

export function AddToCart({ product }: { product: Product }) {
  const mounted = useMounted();
  const quantity = useCartStore(
    (s) => s.items.find((i) => i.id === product.id)?.quantity ?? 0,
  );
  const add = useCartStore((s) => s.add);
  const increment = useCartStore((s) => s.increment);
  const decrement = useCartStore((s) => s.decrement);

  // Antes de montar (e quando não está no carrinho): botão "Adicionar".
  if (!mounted || quantity === 0) {
    return (
      <button
        type="button"
        onClick={() => add(product)}
        className="rounded-full border border-river px-4 py-1.5 text-sm text-river transition-colors hover:bg-river hover:text-paper"
      >
        Adicionar
      </button>
    );
  }

  return (
    <div className="inline-flex items-center gap-3">
      <button
        type="button"
        aria-label={`Remover uma unidade de ${product.name}`}
        onClick={() => decrement(product.id)}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-lg leading-none text-ink transition-colors hover:border-river"
      >
        −
      </button>
      <span aria-live="polite" className="w-5 text-center tabular-nums">
        {quantity}
      </span>
      <button
        type="button"
        aria-label={`Adicionar uma unidade de ${product.name}`}
        onClick={() => increment(product.id)}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-lg leading-none text-ink transition-colors hover:border-river"
      >
        +
      </button>
    </div>
  );
}
