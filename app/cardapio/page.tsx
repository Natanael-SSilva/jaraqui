import type { Metadata } from 'next';
import { getMenu } from '@/lib/menu';
import { SiteHeader } from '@/components/site/SiteHeader';
import { MenuBrowser } from '@/components/menu/MenuBrowser';
import { CartBar } from '@/components/cart/CartBar';

export const metadata: Metadata = {
  title: 'Cardápio — Jaraqui, Cozinha Amazônica',
  description:
    'Peixes do rio, pratos da floresta e sabores amazônicos. Veja o cardápio do Jaraqui em Manaus.',
};

// Dados vêm do banco e o admin os edita; sempre renderizar sob demanda.
export const dynamic = 'force-dynamic';

export default async function CardapioPage() {
  const { categories, products } = await getMenu();

  return (
    <>
      <div className="bg-river text-paper">
        <SiteHeader />
        <div className="mx-auto max-w-3xl px-6 pb-14 pt-6 text-center">
          <p className="mb-4 text-sm uppercase tracking-[0.3em] text-urucum">
            Cardápio
          </p>
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">
            Do rio e da floresta
          </h1>
          <p className="mx-auto mt-4 max-w-md leading-relaxed text-paper/70">
            Ingredientes amazônicos de origem conhecida, preparados com técnica
            e respeito à tradição.
          </p>
        </div>
        <svg
          className="block w-full"
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          style={{ height: 32 }}
          aria-hidden="true"
        >
          <path
            d="M0,24 C240,48 480,4 720,20 C960,36 1200,8 1440,26 L1440,48 L0,48 Z"
            fill="rgb(var(--color-paper))"
          />
        </svg>
      </div>

      <MenuBrowser categories={categories} products={products} />
      <CartBar />
    </>
  );
}
