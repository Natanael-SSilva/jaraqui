import { createClient } from '@/lib/supabase/server';
import type { Settings } from '@/lib/types';

/** Busca a linha única de configurações do restaurante. */
export async function getSettings(): Promise<Settings> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('settings')
    .select('*')
    .eq('id', 1)
    .single();

  if (error) throw new Error(error.message);
  return data as Settings;
}
