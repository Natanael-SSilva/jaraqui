import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-river px-6 text-center text-paper">
      <p className="mb-4 text-sm uppercase tracking-[0.3em] text-urucum">
        Erro 404
      </p>
      <h1 className="font-display text-5xl">Página não encontrada</h1>
      <p className="mt-4 max-w-sm text-paper/70">
        O prato que você procura saiu do cardápio — ou o endereço está errado.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-full bg-paper px-6 py-3 text-sm text-river transition-opacity hover:opacity-90"
      >
        Voltar ao início
      </Link>
    </main>
  );
}
