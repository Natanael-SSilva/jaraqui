import Link from 'next/link';
import type { Settings } from '@/lib/types';

const navLinks = [
  { href: '/', label: 'Início' },
  { href: '/cardapio', label: 'Cardápio' },
  { href: '/sobre', label: 'Sobre' },
  { href: '/contato', label: 'Contato' },
];

export function SiteFooter({ settings }: { settings: Settings }) {
  const whatsappHref = `https://wa.me/${settings.whatsapp_number.replace(/\D/g, '')}`;
  const year = new Date().getFullYear();

  return (
    <footer className="bg-river text-paper">
      <div className="mx-auto grid max-w-5xl gap-10 px-6 py-14 sm:grid-cols-3">
        <div>
          <p className="font-display text-2xl">Jaraqui</p>
          <p className="mt-2 max-w-xs text-sm text-paper/70">
            Cozinha amazônica contemporânea em Manaus.
          </p>
        </div>

        <nav aria-label="Rodapé">
          <p className="mb-3 text-xs uppercase tracking-wide text-paper/50">
            Navegação
          </p>
          <ul className="space-y-2 text-sm">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="text-paper/80 transition-colors hover:text-paper"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="mb-3 text-xs uppercase tracking-wide text-paper/50">
            Contato
          </p>
          <p className="text-sm text-paper/80">{settings.address}</p>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block text-sm text-paper underline-offset-4 hover:underline"
          >
            Falar no WhatsApp
          </a>
        </div>
      </div>

      <div className="border-t border-paper/10 py-6 text-center text-xs text-paper/50">
        © {year} Jaraqui · Projeto fictício de demonstração
      </div>
    </footer>
  );
}
