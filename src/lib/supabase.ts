import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { RecordType, VaultProfileRow, VaultRecordRow } from './types';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

export const isSupabaseConfigured =
  supabaseUrl.length > 0 &&
  supabaseAnonKey.length > 0 &&
  !supabaseUrl.includes('YOUR_PROJECT_REF') &&
  !supabaseAnonKey.includes('YOUR_SUPABASE_ANON_KEY');

let client: SupabaseClient | null = null;

if (isSupabaseConfigured) {
  client = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  });
}

export function getSupabaseClient(): SupabaseClient {
  if (!client) {
    throw new Error('Supabase environment variables are not configured.');
  }
  return client;
}

export async function fetchVaultProfile(userId: string): Promise<VaultProfileRow | null> {
  const sb = getSupabaseClient();
  const { data, error } = await sb
    .from('vault_profiles')
    .select('user_id, username, kdf_salt, key_check_cipher, key_check_iv, created_at')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return data as VaultProfileRow | null;
}

export async function insertVaultProfile(profile: Omit<VaultProfileRow, 'created_at'>): Promise<void> {
  const sb = getSupabaseClient();
  const { error } = await sb.from('vault_profiles').insert(profile);
  if (error) throw error;
}

export async function fetchEncryptedRecords(userId: string): Promise<VaultRecordRow[]> {
  const sb = getSupabaseClient();
  const { data, error } = await sb
    .from('vault_records')
    .select('id, user_id, record_type, ciphertext, iv, updated_at')
    .eq('user_id', userId)
    .order('updated_at', { ascending: true });

  if (error) throw error;
  return (data ?? []) as VaultRecordRow[];
}

export async function upsertEncryptedRecord(payload: {
  id: string;
  user_id: string;
  record_type: RecordType;
  ciphertext: string;
  iv: string;
}): Promise<void> {
  const sb = getSupabaseClient();
  const { error } = await sb.from('vault_records').upsert(
    {
      ...payload,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );
  if (error) throw error;
}

export async function deleteEncryptedRecord(id: string, userId: string): Promise<void> {
  const sb = getSupabaseClient();
  const { error } = await sb
    .from('vault_records')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);
  if (error) throw error;
}

export async function deleteAllUserRecords(userId: string): Promise<void> {
  const sb = getSupabaseClient();
  const { error } = await sb.from('vault_records').delete().eq('user_id', userId);
  if (error) throw error;
}
