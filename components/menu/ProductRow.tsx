import { formatPrice } from '@/lib/format';
import type { Product } from '@/lib/types';
import { DietaryTags } from './DietaryTags';
import { AddToCart } from '@/components/cart/AddToCart';

export function ProductRow({ product }: { product: Product }) {
  const unavailable = !product.is_available;

  return (
    <article
      className={`border-b border-line/70 py-5 ${unavailable ? 'opacity-55' : ''}`}
    >
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="font-display text-xl leading-snug text-ink">
          {product.name}
        </h3>
        <div className="flex items-baseline gap-3 whitespace-nowrap">
          {unavailable && (
            <span className="rounded-full border border-line px-2 py-0.5 text-[11px] uppercase tracking-wide text-muted">
              Esgotado
            </span>
          )}
          <span className="font-medium tabular-nums text-ink">
            {formatPrice(product.price_cents)}
          </span>
        </div>
      </div>

      {product.description && (
        <p className="mt-1 max-w-prose leading-relaxed text-muted">
          {product.description}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between gap-4">
        <DietaryTags product={product} />
        {product.is_available && (
          <div className="shrink-0">
            <AddToCart product={product} />
          </div>
        )}
      </div>
    </article>
  );
}
