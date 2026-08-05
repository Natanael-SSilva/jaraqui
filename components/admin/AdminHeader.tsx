import Link from 'next/link';
import { LogoutButton } from './LogoutButton';

export function AdminHeader({ email }: { email?: string | null }) {
  return (
    <header className="bg-river text-paper">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        <Link href="/admin" className="font-display text-xl">
          Jaraqui · Admin
        </Link>
        <div className="flex items-center gap-4 text-sm">
          {email && (
            <span className="hidden text-paper/70 sm:inline">{email}</span>
          )}
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
