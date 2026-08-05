import Link from 'next/link';
import { getFeaturedProducts } from '@/lib/menu';
import { getSettings } from '@/lib/settings';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';
import { HoursTable } from '@/components/site/HoursTable';
import { FeaturedDishes } from '@/components/home/FeaturedDishes';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [featured, settings] = await Promise.all([
    getFeaturedProducts(),
    getSettings(),
  ]);

  return (
    <>
      {/* Hero */}
      <div className="bg-river text-paper">
        <SiteHeader />
        <div className="mx-auto max-w-3xl px-6 pb-20 pt-12 text-center">
          <p className="mb-6 text-sm font-medium uppercase tracking-[0.3em] text-urucum">
            Manaus · Amazônia
          </p>
          <h1 className="font-display text-6xl leading-none sm:text-7xl md:text-8xl">
            Jaraqui
          </h1>
          <p className="mt-3 font-display text-2xl italic text-paper/80 sm:text-3xl">
            Cozinha amazônica
          </p>
          <p className="mx-auto mt-8 max-w-md leading-relaxed text-paper/70">
            Sabores do rio e da floresta, servidos com o cuidado de quem
            conhece a origem de cada ingrediente.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/cardapio"
              className="rounded-full bg-paper px-6 py-3 text-sm tracking-wide text-river transition-opacity hover:opacity-90"
            >
              Ver o cardápio
            </Link>
            <Link
              href="/sobre"
              className="rounded-full border border-paper/30 px-6 py-3 text-sm tracking-wide text-paper transition-colors hover:bg-paper/10"
            >
              Nossa história
            </Link>
          </div>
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

      {/* Destaques */}
      <section className="mx-auto max-w-3xl px-6 py-16">
        <div className="mb-8 flex items-baseline justify-between">
          <h2 className="font-display text-3xl text-river">Pratos da casa</h2>
          <Link
            href="/cardapio"
            className="text-sm text-urucum underline-offset-4 hover:underline"
          >
            Ver o cardápio completo
          </Link>
        </div>
        <FeaturedDishes products={featured} />
      </section>

      {/* Sobre — chamada */}
      <section className="bg-forest/5">
        <div className="mx-auto max-w-2xl px-6 py-16 text-center">
          <p className="font-display text-2xl leading-relaxed text-ink sm:text-3xl">
            “Não inventamos a Amazônia no prato. Servimos a que já existe, com
            cuidado.”
          </p>
          <Link
            href="/sobre"
            className="mt-8 inline-block rounded-full border border-river px-6 py-3 text-sm text-river transition-colors hover:bg-river hover:text-paper"
          >
            Conheça o Jaraqui
          </Link>
        </div>
      </section>

      {/* Visite */}
      <section className="mx-auto max-w-3xl px-6 py-16">
        <div className="grid gap-12 sm:grid-cols-2">
          <div>
            <h2 className="mb-4 font-display text-2xl text-river">Horário</h2>
            <HoursTable hours={settings.hours} />
          </div>
          <div>
            <h2 className="mb-4 font-display text-2xl text-river">
              Onde estamos
            </h2>
            <p className="leading-relaxed text-muted">{settings.address}</p>
            <Link
              href="/contato"
              className="mt-4 inline-block text-sm text-urucum underline-offset-4 hover:underline"
            >
              Ver no mapa e contato
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter settings={settings} />
    </>
  );
}
