/**
 * Formata um valor em centavos (inteiro) como moeda pt-BR.
 * Ex.: formatPrice(4990) -> "R$ 49,90"
 */
export function formatPrice(cents: number, currency = 'BRL'): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency,
  }).format(cents / 100);
}
