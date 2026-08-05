'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { z } from 'zod';
import type { Settings } from '@/lib/types';
import { useCartStore, selectSubtotal } from '@/store/cart';
import { useMounted } from '@/lib/useMounted';
import { formatPrice } from '@/lib/format';
import { isOpenNow } from '@/lib/hours';
import {
  buildOrderMessage,
  buildWhatsappUrl,
  parseReaisToCents,
  type PaymentMethod,
} from '@/lib/order';

const schema = z
  .object({
    mode: z.enum(['retirada', 'entrega']),
    name: z.string().trim().min(2, 'Informe seu nome'),
    phone: z.string().trim().min(8, 'Informe um telefone válido'),
    street: z.string().trim().optional(),
    number: z.string().trim().optional(),
    district: z.string().trim().optional(),
    complement: z.string().trim().optional(),
    reference: z.string().trim().optional(),
    payment: z.enum(['pix', 'dinheiro', 'cartao']),
    changeFor: z.string().trim().optional(),
    note: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.mode === 'entrega') {
      if (!data.street || data.street.length < 2)
        ctx.addIssue({ code: 'custom', path: ['street'], message: 'Informe a rua' });
      if (!data.number || data.number.length < 1)
        ctx.addIssue({ code: 'custom', path: ['number'], message: 'Informe o número' });
      if (!data.district || data.district.length < 2)
        ctx.addIssue({ code: 'custom', path: ['district'], message: 'Informe o bairro' });
    }
    if (data.payment === 'dinheiro' && data.changeFor && data.changeFor.length > 0) {
      if (parseReaisToCents(data.changeFor) === null)
        ctx.addIssue({ code: 'custom', path: ['changeFor'], message: 'Valor inválido' });
    }
  });

type FormValues = z.infer<typeof schema>;
type Errors = Partial<Record<keyof FormValues, string>>;

const paymentOptions: { key: PaymentMethod; label: string }[] = [
  { key: 'pix', label: 'Pix' },
  { key: 'dinheiro', label: 'Dinheiro' },
  { key: 'cartao', label: 'Cartão' },
];

function Field(props: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  placeholder?: string;
  inputMode?: 'text' | 'tel' | 'numeric' | 'decimal';
}) {
  const { id, label, value, onChange, error, placeholder, inputMode } = props;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm text-ink">
        {label}
      </label>
      <input
        id={id}
        value={value}
        inputMode={inputMode}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full border-b bg-transparent py-2 text-ink placeholder:text-muted focus:outline-none ${
          error ? 'border-urucum' : 'border-line focus:border-river'
        }`}
      />
      {error && <p className="mt-1 text-xs text-urucum">{error}</p>}
    </div>
  );
}

const toggleBase =
  'flex-1 rounded-full border px-4 py-2.5 text-sm transition-colors';
const toggleOn = 'border-river bg-river text-paper';
const toggleOff = 'border-line text-ink hover:border-river';

export function CheckoutForm({ settings }: { settings: Settings }) {
  const mounted = useMounted();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore(selectSubtotal);
  const clear = useCartStore((s) => s.clear);

  const [form, setForm] = useState<FormValues>({
    mode: 'retirada',
    name: '',
    phone: '',
    street: '',
    number: '',
    district: '',
    complement: '',
    reference: '',
    payment: 'pix',
    changeFor: '',
    note: '',
  });
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState<{ url: string } | null>(null);
  const [open, setOpen] = useState<boolean | null>(null);

  useEffect(() => setOpen(isOpenNow(settings.hours)), [settings.hours]);

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const deliveryFee = form.mode === 'entrega' ? settings.delivery_fee_cents : 0;
  const total = subtotal + deliveryFee;
  const belowMin =
    form.mode === 'entrega' &&
    settings.min_order_cents > 0 &&
    subtotal < settings.min_order_cents;

  const handleSubmit = () => {
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const errs: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FormValues;
        if (!errs[key]) errs[key] = issue.message;
      }
      setErrors(errs);
      return;
    }
    setErrors({});
    if (belowMin) return;

    const data = parsed.data;
    const changeForCents =
      data.payment === 'dinheiro' && data.changeFor
        ? parseReaisToCents(data.changeFor)
        : null;

    const message = buildOrderMessage({
      restaurantName: settings.restaurant_name,
      items,
      mode: data.mode,
      subtotalCents: subtotal,
      deliveryFeeCents: deliveryFee,
      totalCents: total,
      customerName: data.name,
      customerPhone: data.phone,
      address:
        data.mode === 'entrega'
          ? {
              street: data.street ?? '',
              number: data.number ?? '',
              district: data.district ?? '',
              complement: data.complement,
              reference: data.reference,
            }
          : undefined,
      payment: data.payment,
      changeForCents,
      note: data.note,
    });

    const url = buildWhatsappUrl(settings.whatsapp_number, message);
    window.open(url, '_blank', 'noopener,noreferrer');
    setSent({ url });
  };

  if (!mounted) {
    return <div className="mx-auto max-w-xl px-6 py-16 text-muted">Carregando…</div>;
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-xl px-6 py-20 text-center">
        <h1 className="font-display text-3xl text-ink">
          Pedido pronto para enviar
        </h1>
        <p className="mt-3 text-muted">
          Abrimos o WhatsApp com o seu pedido. Se ele não abriu
          automaticamente, use o botão abaixo.
        </p>
        <a
          href={sent.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-block rounded-full bg-river px-6 py-3 text-paper transition-opacity hover:opacity-90"
        >
          Abrir WhatsApp
        </a>
        <div className="mt-8 flex flex-col items-center gap-3 text-sm">
          <Link
            href="/cardapio"
            className="text-ink underline-offset-4 hover:underline"
          >
            Voltar ao cardápio
          </Link>
          <button
            type="button"
            onClick={() => clear()}
            className="text-muted transition-colors hover:text-urucum"
          >
            Limpar carrinho
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="font-display text-3xl text-ink">
          Não há itens para finalizar
        </h1>
        <p className="mt-3 text-muted">Adicione pratos ao carrinho primeiro.</p>
        <Link
          href="/cardapio"
          className="mt-8 inline-block rounded-full bg-river px-6 py-3 text-sm text-paper transition-opacity hover:opacity-90"
        >
          Ver o cardápio
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-6 py-10">
      <h1 className="mb-8 font-display text-3xl text-ink">Finalizar pedido</h1>

      {open === false && (
        <p className="mb-8 rounded-lg border border-line bg-forest/5 px-4 py-3 text-sm text-ink">
          No momento estamos fechados. Você pode enviar o pedido mesmo assim —
          vamos vê-lo assim que reabrirmos.
        </p>
      )}

      <div className="space-y-8">
        {/* Tipo de pedido */}
        <div>
          <span className="mb-2 block text-sm text-ink">Como prefere receber?</span>
          <div role="group" aria-label="Tipo de pedido" className="flex gap-3">
            <button
              type="button"
              aria-pressed={form.mode === 'retirada'}
              onClick={() => set('mode', 'retirada')}
              className={`${toggleBase} ${form.mode === 'retirada' ? toggleOn : toggleOff}`}
            >
              Retirada
            </button>
            <button
              type="button"
              aria-pressed={form.mode === 'entrega'}
              onClick={() => set('mode', 'entrega')}
              className={`${toggleBase} ${form.mode === 'entrega' ? toggleOn : toggleOff}`}
            >
              Entrega
            </button>
          </div>
        </div>

        {/* Contato */}
        <Field
          id="name"
          label="Nome"
          value={form.name}
          onChange={(v) => set('name', v)}
          error={errors.name}
          placeholder="Seu nome"
        />
        <Field
          id="phone"
          label="Telefone"
          value={form.phone}
          onChange={(v) => set('phone', v)}
          error={errors.phone}
          placeholder="(92) 90000-0000"
          inputMode="tel"
        />

        {/* Endereço (entrega) */}
        {form.mode === 'entrega' && (
          <div className="space-y-6 border-l-2 border-line pl-5">
            <Field
              id="street"
              label="Rua"
              value={form.street ?? ''}
              onChange={(v) => set('street', v)}
              error={errors.street}
              placeholder="Nome da rua"
            />
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-1">
                <Field
                  id="number"
                  label="Número"
                  value={form.number ?? ''}
                  onChange={(v) => set('number', v)}
                  error={errors.number}
                  placeholder="123"
                  inputMode="numeric"
                />
              </div>
              <div className="col-span-2">
                <Field
                  id="district"
                  label="Bairro"
                  value={form.district ?? ''}
                  onChange={(v) => set('district', v)}
                  error={errors.district}
                  placeholder="Bairro"
                />
              </div>
            </div>
            <Field
              id="complement"
              label="Complemento (opcional)"
              value={form.complement ?? ''}
              onChange={(v) => set('complement', v)}
              placeholder="Apto, bloco…"
            />
            <Field
              id="reference"
              label="Ponto de referência (opcional)"
              value={form.reference ?? ''}
              onChange={(v) => set('reference', v)}
              placeholder="Próximo a…"
            />
          </div>
        )}

        {/* Pagamento */}
        <div>
          <span className="mb-2 block text-sm text-ink">Forma de pagamento</span>
          <div role="group" aria-label="Forma de pagamento" className="flex gap-3">
            {paymentOptions.map((opt) => (
              <button
                key={opt.key}
                type="button"
                aria-pressed={form.payment === opt.key}
                onClick={() => set('payment', opt.key)}
                className={`${toggleBase} ${form.payment === opt.key ? toggleOn : toggleOff}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {form.payment === 'dinheiro' && (
            <div className="mt-4">
              <Field
                id="changeFor"
                label="Troco para quanto? (opcional)"
                value={form.changeFor ?? ''}
                onChange={(v) => set('changeFor', v)}
                error={errors.changeFor}
                placeholder="Ex.: 100,00"
                inputMode="decimal"
              />
            </div>
          )}
        </div>

        {/* Observação geral */}
        <div>
          <label htmlFor="note" className="mb-1 block text-sm text-ink">
            Observações do pedido (opcional)
          </label>
          <textarea
            id="note"
            value={form.note ?? ''}
            onChange={(e) => set('note', e.target.value)}
            rows={3}
            placeholder="Algo que devemos saber sobre o pedido?"
            className="w-full resize-none border-b border-line bg-transparent py-2 text-ink placeholder:text-muted focus:border-river focus:outline-none"
          />
        </div>

        {/* Resumo */}
        <div className="rounded-lg border border-line p-5">
          <div className="flex justify-between text-sm text-muted">
            <span>Subtotal</span>
            <span className="tabular-nums text-ink">{formatPrice(subtotal)}</span>
          </div>
          {form.mode === 'entrega' && (
            <div className="mt-2 flex justify-between text-sm text-muted">
              <span>Entrega</span>
              <span className="tabular-nums text-ink">
                {formatPrice(deliveryFee)}
              </span>
            </div>
          )}
          <div className="mt-3 flex items-baseline justify-between border-t border-line pt-3">
            <span className="text-ink">Total</span>
            <span className="font-display text-2xl tabular-nums text-ink">
              {formatPrice(total)}
            </span>
          </div>
          {belowMin && (
            <p className="mt-3 text-sm text-urucum">
              Pedido mínimo para entrega: {formatPrice(settings.min_order_cents)}.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={belowMin}
          className="w-full rounded-full bg-river px-6 py-3.5 text-paper transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Enviar pedido pelo WhatsApp
        </button>
      </div>
    </div>
  );
}
