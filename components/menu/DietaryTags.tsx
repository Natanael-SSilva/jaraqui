import type { Product } from '@/lib/types';
import { allergenLabels } from '@/lib/labels';

type Mark = { label: string; tone: 'green' | 'spice' };

const toneClasses: Record<Mark['tone'], string> = {
  green: 'border-forest/30 bg-forest/5 text-forest',
  spice: 'border-urucum/30 bg-urucum/5 text-urucum',
};

export function DietaryTags({
  product,
  className = '',
}: {
  product: Product;
  className?: string;
}) {
  const marks: Mark[] = [];
  if (product.vegan) marks.push({ label: 'Vegano', tone: 'green' });
  else if (product.vegetarian) marks.push({ label: 'Vegetariano', tone: 'green' });
  if (product.spicy) marks.push({ label: 'Picante', tone: 'spice' });

  const allergens = product.allergens.map((a) => allergenLabels[a] ?? a);

  if (marks.length === 0 && allergens.length === 0) return null;

  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-2 ${className}`}>
      {marks.map((m) => (
        <span
          key={m.label}
          className={`rounded-full border px-2 py-0.5 text-xs font-medium ${toneClasses[m.tone]}`}
        >
          {m.label}
        </span>
      ))}
      {allergens.length > 0 && (
        <span className="text-xs text-muted">
          Contém: {allergens.join(' · ')}
        </span>
      )}
    </div>
  );
}
