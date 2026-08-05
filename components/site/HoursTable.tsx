import type { WeekHours } from '@/lib/types';

const days: { key: keyof WeekHours; label: string }[] = [
  { key: 'seg', label: 'Segunda' },
  { key: 'ter', label: 'Terça' },
  { key: 'qua', label: 'Quarta' },
  { key: 'qui', label: 'Quinta' },
  { key: 'sex', label: 'Sexta' },
  { key: 'sab', label: 'Sábado' },
  { key: 'dom', label: 'Domingo' },
];

export function HoursTable({ hours }: { hours: WeekHours }) {
  return (
    <dl className="divide-y divide-line">
      {days.map((d) => {
        const h = hours[d.key];
        return (
          <div key={d.key} className="flex justify-between py-2 text-sm">
            <dt className="text-muted">{d.label}</dt>
            <dd className="tabular-nums text-ink">
              {h.closed ? 'Fechado' : `${h.open} – ${h.close}`}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
