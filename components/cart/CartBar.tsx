'use client';

import Link from 'next/link';
import { useCartStore, selectCount, selectSubtotal } from '@/store/cart';
import { useMounted } from '@/lib/useMounted';
import { formatPrice } from '@/lib/format';

export function CartBar() {
  const mounted = useMounted();
  const count = useCartStore(selectCount);
  const subtotal = useCartStore(selectSubtotal);

  if (!mounted || count === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-20">
      <div className="mx-auto max-w-3xl px-4 pb-4">
        <Link
          href="/carrinho"
          className="flex items-center justify-between rounded-full bg-river px-5 py-3 text-paper shadow-lg transition-opacity hover:opacity-95"
        >
          <span className="text-sm">
            {count} {count === 1 ? 'item' : 'itens'}
          </span>
          <span className="font-medium">
            Ver carrinho · {formatPrice(subtotal)}
          </span>
        </Link>
      </div>
    </div>
  );
}
