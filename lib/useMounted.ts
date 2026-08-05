'use client';

import { useEffect, useState } from 'react';

/**
 * Retorna true apenas depois da montagem no cliente. Usado para adiar a
 * exibição de dados do carrinho (que vêm do localStorage) e evitar
 * divergência de hidratação com o HTML do servidor.
 */
export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
