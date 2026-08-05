'use client';

import { useMemo, useState } from 'react';
import type { Category, Product } from '@/lib/types';
import { ProductRow } from './ProductRow';

type Diet = 'vegetarian' | 'vegan' | 'spicy';

const dietOptions: { key: Diet; label: string }[] = [
  { key: 'vegetarian', label: 'Vegetariano' },
  { key: 'vegan', label: 'Vegano' },
  { key: 'spicy', label: 'Picante' },
];

/** Remove acentos e caixa para busca tolerante em português. */
const normalize = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function MenuBrowser({
  categories,
  products,
}: {
  categories: Category[];
  products: Product[];
}) {
  const [query, setQuery] = useState('');
  const [activeCat, setActiveCat] = useState<string>('all');
  const [diets, setDiets] = useState<Record<Diet, boolean>>({
    vegetarian: false,
    vegan: false,
    spicy: false,
  });

  const toggleDiet = (key: Diet) =>
    setDiets((prev) => ({ ...prev, [key]: !prev[key] }));

  const hasFilters =
    query.trim() !== '' ||
    activeCat !== 'all' ||
    diets.vegetarian ||
    diets.vegan ||
    diets.spicy;

  const reset = () => {
    setQuery('');
    setActiveCat('all');
    setDiets({ vegetarian: false, vegan: false, spicy: false });
  };

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return products.filter((p) => {
      if (diets.vegetarian && !p.vegetarian) return false;
      if (diets.vegan && !p.vegan) return false;
      if (diets.spicy && !p.spicy) return false;
      if (q) {
        const haystack = normalize(`${p.name} ${p.description}`);
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [products, query, diets]);

  const sections = useMemo(
    () =>
      categories
        .filter((c) => activeCat === 'all' || c.slug === activeCat)
        .map((c) => ({
          category: c,
          items: filtered.filter((p) => p.category_id === c.id),
        }))
        .filter((s) => s.items.length > 0),
    [categories, filtered, activeCat],
  );

  const totalShown = sections.reduce((n, s) => n + s.items.length, 0);
  const chipBase =
    'shrink-0 rounded-full border px-3 py-1.5 text-sm transition-colors';

  return (
    <div>
      {/* Barra de busca e filtros */}
      <div className="sticky top-0 z-10 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto max-w-3xl space-y-3 px-6 py-4">
          <div role="search">
            <label htmlFor="menu-search" className="sr-only">
              Buscar prato
            </label>
            <input
              id="menu-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar prato por nome ou ingrediente…"
              className="w-full border-b border-line bg-transparent py-2 text-ink placeholder:text-muted focus:border-river focus:outline-none"
            />
          </div>

          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            <button
              type="button"
              aria-pressed={activeCat === 'all'}
              onClick={() => setActiveCat('all')}
              className={`${chipBase} ${
                activeCat === 'all'
                  ? 'border-river bg-river text-paper'
                  : 'border-line text-ink hover:border-river'
              }`}
            >
              Tudo
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={activeCat === c.slug}
                onClick={() => setActiveCat(c.slug)}
                className={`${chipBase} ${
                  activeCat === c.slug
                    ? 'border-river bg-river text-paper'
                    : 'border-line text-ink hover:border-river'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {dietOptions.map((opt) => {
              const active = diets[opt.key];
              return (
                <button
                  key={opt.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleDiet(opt.key)}
                  className={`${chipBase} ${
                    active
                      ? 'border-urucum bg-urucum/10 text-urucum'
                      : 'border-line text-muted hover:border-urucum hover:text-urucum'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Resultado */}
      <div className="mx-auto max-w-3xl px-6 pb-24 pt-6">
        {totalShown === 0 ? (
          <div className="py-20 text-center">
            <p className="font-display text-2xl text-ink">
              Nenhum prato encontrado
            </p>
            <p className="mt-2 text-muted">
              Ajuste a busca ou os filtros para ver mais opções.
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={reset}
                className="mt-6 rounded-full bg-river px-5 py-2 text-sm text-paper transition-opacity hover:opacity-90"
              >
                Limpar filtros
              </button>
            )}
          </div>
        ) : (
          sections.map((section) => (
            <section key={section.category.id} className="mb-12">
              <h2 className="mb-2 border-b border-river/20 pb-2 font-display text-2xl text-river">
                {section.category.name}
              </h2>
              {section.items.map((p) => (
                <ProductRow key={p.id} product={p} />
              ))}
            </section>
          ))
        )}
      </div>
    </div>
  );
}
