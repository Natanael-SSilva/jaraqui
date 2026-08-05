'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CartButton } from '@/components/cart/CartButton';

const links = [
  { href: '/', label: 'Início' },
  { href: '/cardapio', label: 'Cardápio' },
  { href: '/sobre', label: 'Sobre' },
  { href: '/contato', label: 'Contato' },
];

export function SiteNav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="flex items-center gap-6">
      <nav
        aria-label="Principal"
        className="hidden items-center gap-6 text-sm sm:flex"
      >
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="text-paper/80 transition-colors hover:text-paper"
          >
            {l.label}
          </Link>
        ))}
        <CartButton />
      </nav>

      <div className="flex items-center gap-4 sm:hidden">
        <CartButton />
        <button
          type="button"
          aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((o) => !o)}
          className="text-paper"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            {open ? (
              <>
                <path d="M6 6l12 12" />
                <path d="M18 6L6 18" />
              </>
            ) : (
              <>
                <path d="M4 7h16" />
                <path d="M4 12h16" />
                <path d="M4 17h16" />
              </>
            )}
          </svg>
        </button>
      </div>

      {open && (
        <div
          id="mobile-nav"
          className="absolute inset-x-0 top-16 z-30 border-t border-paper/10 bg-river sm:hidden"
        >
          <nav aria-label="Principal" className="flex flex-col px-6">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="border-b border-paper/10 py-3 text-paper/90 last:border-0"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}
