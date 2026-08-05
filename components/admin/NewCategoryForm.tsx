'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createCategory } from '@/lib/actions/categories';

export function NewCategoryForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const res = await createCategory(name);
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? 'Erro ao criar.');
      return;
    }
    setName('');
    router.refresh();
  };

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label htmlFor="new-category" className="mb-1 block text-sm text-ink">
            Nova categoria
          </label>
          <input
            id="new-category"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex.: Sopas"
            className="w-full border-b border-line bg-transparent py-2 text-ink placeholder:text-muted focus:border-river focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-river px-5 py-2.5 text-sm text-paper transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          Adicionar
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-2 text-sm text-urucum">
          {error}
        </p>
      )}
    </div>
  );
}
