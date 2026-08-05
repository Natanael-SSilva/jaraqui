'use client';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md px-6 py-24 text-center">
      <h1 className="font-display text-2xl text-ink">
        Não foi possível carregar o cardápio
      </h1>
      <p className="mt-3 text-muted">
        Verifique sua conexão e tente novamente em instantes.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-full bg-river px-5 py-2 text-sm text-paper transition-opacity hover:opacity-90"
      >
        Tentar de novo
      </button>
    </div>
  );
}
