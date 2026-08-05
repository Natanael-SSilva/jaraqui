import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Painel — Admin Jaraqui',
  robots: { index: false, follow: false },
};

export default function PainelPage() {
  return (
    <div>
      <h1 className="mb-2 font-display text-3xl text-ink">Painel</h1>
      <p className="mb-8 text-muted">
        Você está autenticado. Gerencie o cardápio do Jaraqui a partir daqui.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/categorias"
          className="rounded-lg border border-line p-6 transition-colors hover:border-river"
        >
          <h2 className="font-display text-xl text-ink">Categorias</h2>
          <p className="mt-1 text-sm text-muted">
            Criar, editar, excluir e ordenar categorias.
          </p>
        </Link>

        <Link
          href="/admin/produtos"
          className="rounded-lg border border-line p-6 transition-colors hover:border-river"
        >
          <h2 className="font-display text-xl text-ink">Produtos</h2>
          <p className="mt-1 text-sm text-muted">
            Cadastrar pratos, preços, disponibilidade e destaques.
          </p>
        </Link>
      </div>
    </div>
  );
}
