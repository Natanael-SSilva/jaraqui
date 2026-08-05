import type { Metadata } from 'next';
import { getSettings } from '@/lib/settings';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';
import { HoursTable } from '@/components/site/HoursTable';

export const metadata: Metadata = {
  title: 'Contato e localização — Jaraqui',
  description:
    'Endereço, mapa, horário de funcionamento e contato do Jaraqui, em Manaus.',
};

export const dynamic = 'force-dynamic';

export default async function ContatoPage() {
  const settings = await getSettings();
  const whatsappHref = `https://wa.me/${settings.whatsapp_number.replace(/\D/g, '')}`;
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(
    settings.address,
  )}&output=embed`;

  return (
    <>
      <div className="bg-river text-paper">
        <SiteHeader />
        <div className="mx-auto max-w-3xl px-6 pb-16 pt-8 text-center">
          <p className="mb-4 text-sm uppercase tracking-[0.3em] text-urucum">
            Contato
          </p>
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">
            Venha nos visitar
          </h1>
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

      <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="grid gap-12 lg:grid-cols-2">
          <div className="space-y-10">
            <div>
              <h2 className="mb-3 font-display text-2xl text-river">Endereço</h2>
              <p className="leading-relaxed text-ink">{settings.address}</p>
            </div>

            <div>
              <h2 className="mb-3 font-display text-2xl text-river">Contato</h2>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block rounded-full bg-river px-6 py-3 text-sm text-paper transition-opacity hover:opacity-90"
              >
                Falar no WhatsApp
              </a>
            </div>

            <div>
              <h2 className="mb-3 font-display text-2xl text-river">Horário</h2>
              <HoursTable hours={settings.hours} />
            </div>

            <div>
              <h2 className="mb-3 font-display text-2xl text-river">
                Pagamento
              </h2>
              <p className="text-ink">Pix, dinheiro e cartão.</p>
            </div>
          </div>

          <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-line lg:aspect-auto lg:min-h-[420px]">
            <iframe
              title="Mapa da localização do Jaraqui"
              src={mapSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0"
            />
          </div>
        </div>
      </section>

      <SiteFooter settings={settings} />
    </>
  );
}
