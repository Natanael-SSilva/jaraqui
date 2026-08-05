import type { Metadata } from 'next';
import { SiteHeader } from '@/components/site/SiteHeader';
import { CartView } from '@/components/cart/CartView';

export const metadata: Metadata = {
  title: 'Carrinho — Jaraqui',
  description: 'Revise os itens do seu pedido antes de finalizar.',
};

export default function CarrinhoPage() {
  return (
    <>
      <div className="bg-river text-paper">
        <SiteHeader />
      </div>
      <CartView />
    </>
  );
}
