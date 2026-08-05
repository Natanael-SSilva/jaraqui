'use client';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-paper px-6 text-center">
      <h1 className="font-display text-3xl text-ink">Algo deu errado</h1>
      <p className="mt-3 max-w-sm text-muted">
        Tivemos um problema ao carregar esta página. Tente novamente.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 rounded-full bg-river px-6 py-3 text-sm text-paper transition-opacity hover:opacity-90"
      >
        Tentar de novo
      </button>
    </main>
  );
}
