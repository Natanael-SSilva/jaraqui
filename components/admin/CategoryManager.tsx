'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Category } from '@/lib/types';
import {
  updateCategory,
  deleteCategory,
  reorderCategories,
} from '@/lib/actions/categories';

type Row = Category & { productCount: number };

export function CategoryManager({ categories }: { categories: Row[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (fn: () => Promise<{ ok: boolean; error?: string }>) => {
    setBusy(true);
    setError(null);
    const res = await fn();
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? 'Ocorreu um erro.');
      return false;
    }
    router.refresh();
    return true;
  };

  const startEdit = (c: Row) => {
    setEditingId(c.id);
    setEditName(c.name);
    setError(null);
  };

  const save = async (id: string) => {
    const ok = await run(() => updateCategory(id, editName));
    if (ok) setEditingId(null);
  };

  const del = async (c: Row) => {
    if (!confirm(`Excluir a categoria "${c.name}"?`)) return;
    await run(() => deleteCategory(c.id));
  };

  const move = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= categories.length) return;
    const ids = categories.map((c) => c.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    await run(() => reorderCategories(ids));
  };

  if (categories.length === 0) {
    return <p className="text-muted">Nenhuma categoria ainda.</p>;
  }

  const arrowBtn =
    'flex h-6 w-6 items-center justify-center rounded border border-line text-xs text-ink transition-colors hover:border-river disabled:opacity-30';

  return (
    <div>
      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-urucum/40 bg-urucum/5 px-4 py-2 text-sm text-urucum"
        >
          {error}
        </p>
      )}

      <ul className="divide-y divide-line">
        {categories.map((c, i) => (
          <li key={c.id} className="flex flex-wrap items-center gap-3 py-3">
            <div className="flex flex-col gap-1">
              <button
                type="button"
                aria-label={`Mover ${c.name} para cima`}
                disabled={i === 0 || busy}
                onClick={() => move(i, -1)}
                className={arrowBtn}
              >
                ↑
              </button>
              <button
                type="button"
                aria-label={`Mover ${c.name} para baixo`}
                disabled={i === categories.length - 1 || busy}
                onClick={() => move(i, 1)}
                className={arrowBtn}
              >
                ↓
              </button>
            </div>

            {editingId === c.id ? (
              <>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  aria-label={`Editar nome de ${c.name}`}
                  className="min-w-0 flex-1 border-b border-line bg-transparent py-1 text-ink focus:border-river focus:outline-none"
                />
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => save(c.id)}
                    disabled={busy}
                    className="rounded-full bg-river px-4 py-1.5 text-sm text-paper disabled:opacity-50"
                  >
                    Salvar
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="text-sm text-muted hover:text-ink"
                  >
                    Cancelar
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="min-w-0 flex-1">
                  <span className="text-ink">{c.name}</span>
                  <span className="ml-2 text-sm text-muted">
                    {c.productCount} produto(s)
                  </span>
                </div>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => startEdit(c)}
                    disabled={busy}
                    className="text-sm text-ink underline-offset-4 hover:underline disabled:opacity-50"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => del(c)}
                    disabled={busy}
                    className="text-sm text-urucum underline-offset-4 hover:underline disabled:opacity-50"
                  >
                    Excluir
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
