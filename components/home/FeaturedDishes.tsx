import { formatPrice } from '@/lib/format';
import type { Product } from '@/lib/types';

export function FeaturedDishes({ products }: { products: Product[] }) {
  if (products.length === 0) return null;

  return (
    <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
      {products.map((p) => (
        <div key={p.id} className="border-b border-line/70 pb-4">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-display text-lg text-ink">{p.name}</h3>
            <span className="tabular-nums text-ink">
              {formatPrice(p.price_cents)}
            </span>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {p.description}
          </p>
        </div>
      ))}
    </div>
  );
}
