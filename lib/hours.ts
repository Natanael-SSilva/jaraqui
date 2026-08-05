import type { WeekHours } from '@/lib/types';

const dayKeys = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'] as const;

const toMinutes = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

/**
 * Indica se o restaurante está aberto no momento, com base no horário do
 * dia corrente. Usa o horário local do dispositivo — adequado para
 * clientes na mesma região do restaurante.
 */
export function isOpenNow(hours: WeekHours, now: Date = new Date()): boolean {
  const day = hours[dayKeys[now.getDay()]];
  if (!day || day.closed) return false;
  const current = now.getHours() * 60 + now.getMinutes();
  return current >= toMinutes(day.open) && current <= toMinutes(day.close);
}
