import Link from 'next/link';
import { SiteNav } from '@/components/site/SiteNav';

/**
 * Cabeçalho do site. Não define cor de fundo — herda do contêiner
 * (usado sobre o bloco verde-rio). Posição relativa para ancorar o
 * menu mobile.
 */
export function SiteHeader() {
  return (
    <header className="relative">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        <Link href="/" className="font-display text-2xl">
          Jaraqui
        </Link>
        <SiteNav />
      </div>
    </header>
  );
}
