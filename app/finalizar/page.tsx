import type { Metadata } from 'next';
import { getSettings } from '@/lib/settings';
import { SiteHeader } from '@/components/site/SiteHeader';
import { CheckoutForm } from '@/components/checkout/CheckoutForm';

export const metadata: Metadata = {
  title: 'Finalizar pedido — Jaraqui',
  description: 'Escolha retirada ou entrega e envie seu pedido pelo WhatsApp.',
};

export const dynamic = 'force-dynamic';

export default async function FinalizarPage() {
  const settings = await getSettings();

  return (
    <>
      <div className="bg-river text-paper">
        <SiteHeader />
      </div>
      <CheckoutForm settings={settings} />
    </>
  );
}
