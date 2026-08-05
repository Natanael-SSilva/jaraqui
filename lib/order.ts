import type { CartItem } from '@/store/cart';
import { formatPrice } from '@/lib/format';

export type OrderMode = 'retirada' | 'entrega';
export type PaymentMethod = 'pix' | 'dinheiro' | 'cartao';

export type OrderAddress = {
  street: string;
  number: string;
  district: string;
  complement?: string;
  reference?: string;
};

export type OrderData = {
  restaurantName: string;
  items: CartItem[];
  mode: OrderMode;
  subtotalCents: number;
  deliveryFeeCents: number;
  totalCents: number;
  customerName: string;
  customerPhone: string;
  address?: OrderAddress;
  payment: PaymentMethod;
  changeForCents?: number | null;
  note?: string;
};

export const paymentLabels: Record<PaymentMethod, string> = {
  pix: 'Pix',
  dinheiro: 'Dinheiro',
  cartao: 'Cartão',
};

/** Monta a mensagem do pedido, com marcação de negrito do WhatsApp (*). */
export function buildOrderMessage(order: OrderData): string {
  const lines: string[] = [];

  lines.push(`*Novo pedido — ${order.restaurantName}*`);
  lines.push('');
  lines.push('*Itens*');
  for (const item of order.items) {
    lines.push(
      `${item.quantity}x ${item.name} — ${formatPrice(item.priceCents * item.quantity)}`,
    );
    if (item.note.trim()) lines.push(`   _obs: ${item.note.trim()}_`);
  }

  lines.push('');
  lines.push(`Subtotal: ${formatPrice(order.subtotalCents)}`);
  if (order.mode === 'entrega') {
    lines.push(`Entrega: ${formatPrice(order.deliveryFeeCents)}`);
  }
  lines.push(`*Total: ${formatPrice(order.totalCents)}*`);

  lines.push('');
  lines.push(`*Tipo:* ${order.mode === 'entrega' ? 'Entrega' : 'Retirada'}`);
  if (order.mode === 'entrega' && order.address) {
    const a = order.address;
    lines.push(`*Endereço:* ${a.street}, ${a.number} — ${a.district}`);
    if (a.complement?.trim()) lines.push(`*Complemento:* ${a.complement.trim()}`);
    if (a.reference?.trim()) lines.push(`*Referência:* ${a.reference.trim()}`);
  }

  let payment = paymentLabels[order.payment];
  if (order.payment === 'dinheiro') {
    payment +=
      order.changeForCents && order.changeForCents > 0
        ? ` (troco para ${formatPrice(order.changeForCents)})`
        : ' (sem troco)';
  }
  lines.push(`*Pagamento:* ${payment}`);

  lines.push('');
  lines.push(`*Cliente:* ${order.customerName}`);
  lines.push(`*Telefone:* ${order.customerPhone}`);

  if (order.note?.trim()) {
    lines.push('');
    lines.push(`*Observações do pedido:* ${order.note.trim()}`);
  }

  return lines.join('\n');
}

/** Monta a URL wa.me com a mensagem codificada. */
export function buildWhatsappUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Converte um texto em reais (ex.: "150", "150,50", "1.500,00") para
 * centavos. Retorna null se não for um número válido.
 */
export function parseReaisToCents(input: string): number | null {
  const cleaned = input
    .replace(/[^\d,.-]/g, '')
    .replace(/\./g, '')
    .replace(',', '.');
  if (cleaned === '') return null;
  const value = Number(cleaned);
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100);
}
