'use client';

import Link from 'next/link';
import { useCartStore, selectSubtotal } from '@/store/cart';
import { useMounted } from '@/lib/useMounted';
import { formatPrice } from '@/lib/format';

export function CartView() {
  const mounted = useMounted();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore(selectSubtotal);
  const increment = useCartStore((s) => s.increment);
  const decrement = useCartStore((s) => s.decrement);
  const remove = useCartStore((s) => s.remove);
  const setNote = useCartStore((s) => s.setNote);
  const clear = useCartStore((s) => s.clear);

  if (!mounted) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16 text-muted">Carregando…</div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="font-display text-3xl text-ink">Seu carrinho está vazio</h1>
        <p className="mt-3 text-muted">
          Explore o cardápio e adicione os pratos que quiser.
        </p>
        <Link
          href="/cardapio"
          className="mt-8 inline-block rounded-full bg-river px-6 py-3 text-sm text-paper transition-opacity hover:opacity-90"
        >
          Ver o cardápio
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="mb-8 font-display text-3xl text-ink">Seu pedido</h1>

      <ul>
        {items.map((item) => (
          <li key={item.id} className="border-b border-line/70 py-6">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-xl text-ink">{item.name}</h2>
              <span className="font-medium tabular-nums text-ink">
                {formatPrice(item.priceCents * item.quantity)}
              </span>
            </div>

            <p className="mt-0.5 text-sm text-muted">
              {formatPrice(item.priceCents)} a unidade
            </p>

            <div className="mt-3">
              <label htmlFor={`note-${item.id}`} className="sr-only">
                Observação para {item.name}
              </label>
              <input
                id={`note-${item.id}`}
                type="text"
                value={item.note}
                onChange={(e) => setNote(item.id, e.target.value)}
                placeholder="Observação (ex.: sem pimenta, ponto da carne…)"
                className="w-full border-b border-line bg-transparent py-1.5 text-sm text-ink placeholder:text-muted focus:border-river focus:outline-none"
              />
            </div>

            <div className="mt-4 flex items-center justify-between">
              <div className="inline-flex items-center gap-3">
                <button
                  type="button"
                  aria-label={`Remover uma unidade de ${item.name}`}
                  onClick={() => decrement(item.id)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-lg leading-none text-ink transition-colors hover:border-river"
                >
                  −
                </button>
                <span aria-live="polite" className="w-5 text-center tabular-nums">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  aria-label={`Adicionar uma unidade de ${item.name}`}
                  onClick={() => increment(item.id)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-lg leading-none text-ink transition-colors hover:border-river"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={() => remove(item.id)}
                className="text-sm text-muted underline-offset-4 transition-colors hover:text-urucum hover:underline"
              >
                Remover
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex items-center justify-between">
        <span className="text-muted">Subtotal</span>
        <span className="font-display text-2xl text-ink">
          {formatPrice(subtotal)}
        </span>
      </div>
      <p className="mt-1 text-right text-xs text-muted">
        Taxa de entrega e total são calculados na finalização.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row-reverse">
        <Link
          href="/finalizar"
          className="rounded-full bg-river px-6 py-3 text-center text-paper transition-opacity hover:opacity-90"
        >
          Finalizar pedido
        </Link>
        <Link
          href="/cardapio"
          className="rounded-full border border-line px-6 py-3 text-center text-ink transition-colors hover:border-river"
        >
          Continuar escolhendo
        </Link>
        <button
          type="button"
          onClick={() => {
            if (confirm('Esvaziar o carrinho?')) clear();
          }}
          className="rounded-full px-6 py-3 text-center text-muted transition-colors hover:text-urucum sm:mr-auto"
        >
          Esvaziar
        </button>
      </div>
    </div>
  );
}
