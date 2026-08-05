'use client';

import Link from 'next/link';
import { useCartStore, selectCount } from '@/store/cart';
import { useMounted } from '@/lib/useMounted';

export function CartButton() {
  const mounted = useMounted();
  const count = useCartStore(selectCount);
  const show = mounted && count > 0;

  return (
    <Link
      href="/carrinho"
      className="relative inline-flex items-center gap-2 text-paper"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
        <path d="M3 6h18" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
      <span className="text-sm">Carrinho</span>
      {show && (
        <span className="ml-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-urucum px-1.5 text-xs font-medium text-paper">
          {count}
        </span>
      )}
    </Link>
  );
}
