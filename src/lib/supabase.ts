import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { HouseholdInfo, RecordType, VaultProfileRow, VaultRecordRow } from './types';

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

export async function fetchEncryptedRecords(
  userId: string,
  householdId: string | null = null
): Promise<VaultRecordRow[]> {
  const sb = getSupabaseClient();
  // Select owner's records OR shared household records (RLS enforces exact permissions)
  if (householdId) {
    const { data, error } = await sb
      .from('vault_records')
      .select('id, user_id, household_id, record_type, ciphertext, iv, updated_at')
      .or(`user_id.eq.${userId},household_id.eq.${householdId}`)
      .order('updated_at', { ascending: true });

    if (error) throw error;
    return (data ?? []) as VaultRecordRow[];
  }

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
  household_id?: string | null;
  record_type: RecordType;
  ciphertext: string;
  iv: string;
}): Promise<void> {
  const sb = getSupabaseClient();
  const row: Record<string, unknown> = {
    id: payload.id,
    user_id: payload.user_id,
    record_type: payload.record_type,
    ciphertext: payload.ciphertext,
    iv: payload.iv,
    updated_at: new Date().toISOString(),
  };
  if (payload.household_id !== undefined) {
    row.household_id = payload.household_id;
  }
  const { error } = await sb.from('vault_records').upsert(row, { onConflict: 'id' });
  if (error) throw error;
}

export async function deleteEncryptedRecord(
  id: string,
  userId: string,
  householdId: string | null = null
): Promise<void> {
  const sb = getSupabaseClient();
  const query = sb.from('vault_records').delete().eq('id', id);
  const { error } = householdId ? await query : await query.eq('user_id', userId);
  if (error) throw error;
}

export async function deleteAllUserRecords(
  userId: string,
  householdId: string | null = null
): Promise<void> {
  const sb = getSupabaseClient();
  if (householdId) {
    const { error } = await sb
      .from('vault_records')
      .delete()
      .or(`user_id.eq.${userId},household_id.eq.${householdId}`);
    if (error) throw error;
    return;
  }
  const { error } = await sb.from('vault_records').delete().eq('user_id', userId);
  if (error) throw error;
}

/* ── Shared Household helpers ───────────────────────────────────────── */

export interface HouseholdMembershipRow {
  household_id: string;
  user_id: string;
  username: string;
  role: 'owner' | 'member';
  wrapped_key: string;
  wrapped_key_iv: string;
}

export async function fetchMyHouseholdMembership(
  userId: string
): Promise<HouseholdMembershipRow | null> {
  const sb = getSupabaseClient();
  const { data, error } = await sb
    .from('household_members')
    .select('household_id, user_id, username, role, wrapped_key, wrapped_key_iv')
    .eq('user_id', userId)
    .maybeSingle();

  // Gracefully return null if household migration SQL hasn't been executed yet
  if (error) return null;
  return (data as HouseholdMembershipRow | null) ?? null;
}

export async function fetchHouseholdInfo(
  householdId: string,
  myRole: 'owner' | 'member'
): Promise<HouseholdInfo | null> {
  const sb = getSupabaseClient();
  const [{ data: hData, error: hErr }, { data: mData, error: mErr }] = await Promise.all([
    sb
      .from('households')
      .select('id, name, avatar_data_url, invite_code')
      .eq('id', householdId)
      .maybeSingle(),
    sb
      .from('household_members')
      .select('user_id, username, role, designation')
      .eq('household_id', householdId)
      .order('joined_at', { ascending: true }),
  ]);

  if (hErr || mErr || !hData) return null;
  return {
    id: hData.id,
    name: hData.name,
    avatar_data_url: hData.avatar_data_url ?? null,
    invite_code: hData.invite_code,
    role: myRole,
    members: (mData ?? []) as HouseholdInfo['members'],
  };
}

export async function updateHouseholdDetails(params: {
  householdId: string;
  name: string;
  avatar_data_url?: string | null;
}): Promise<void> {
  const sb = getSupabaseClient();
  const { error } = await sb
    .from('households')
    .update({
      name: params.name,
      avatar_data_url: params.avatar_data_url ?? null,
    })
    .eq('id', params.householdId);
  if (error) {
    throw new Error(error.message ?? 'Unable to update household details.');
  }
}

export async function createHouseholdRecord(params: {
  name: string;
  invite_code: string;
  invite_salt: string;
  invite_wrapped_key: string;
  invite_iv: string;
  created_by: string;
  username: string;
  owner_wrapped_key: string;
  owner_wrapped_key_iv: string;
}): Promise<string> {
  const sb = getSupabaseClient();
  const { data: hData, error: hErr } = await sb
    .from('households')
    .insert({
      name: params.name,
      invite_code: params.invite_code,
      invite_salt: params.invite_salt,
      invite_wrapped_key: params.invite_wrapped_key,
      invite_iv: params.invite_iv,
      created_by: params.created_by,
    })
    .select('id')
    .single();

  if (hErr || !hData) {
    throw new Error(hErr?.message ?? 'Unable to create household.');
  }

  const { error: mErr } = await sb.from('household_members').insert({
    household_id: hData.id,
    user_id: params.created_by,
    username: params.username,
    role: 'owner',
    designation: 'Owner',
    wrapped_key: params.owner_wrapped_key,
    wrapped_key_iv: params.owner_wrapped_key_iv,
  });

  if (mErr) {
    throw new Error(mErr.message ?? 'Unable to add owner to household.');
  }

  return hData.id as string;
}

export async function lookupHouseholdByCode(code: string): Promise<{
  id: string;
  name: string;
  invite_salt: string;
  invite_wrapped_key: string;
  invite_iv: string;
} | null> {
  const sb = getSupabaseClient();
  const { data, error } = await sb.rpc('lookup_household_by_code', {
    p_code: code.trim().toUpperCase(),
  });
  if (error) {
    throw new Error(error.message ?? 'Unable to look up invite code.');
  }
  const rows = (data ?? []) as Array<{
    id: string;
    name: string;
    invite_salt: string;
    invite_wrapped_key: string;
    invite_iv: string;
  }>;
  return rows[0] ?? null;
}

export async function joinHouseholdMember(params: {
  household_id: string;
  user_id: string;
  username: string;
  designation: string;
  wrapped_key: string;
  wrapped_key_iv: string;
}): Promise<void> {
  const sb = getSupabaseClient();
  const { error } = await sb.from('household_members').insert({
    household_id: params.household_id,
    user_id: params.user_id,
    username: params.username,
    role: 'member',
    designation: params.designation || 'Member',
    wrapped_key: params.wrapped_key,
    wrapped_key_iv: params.wrapped_key_iv,
  });
  if (error) {
    throw new Error(error.message ?? 'Unable to join household.');
  }
}

export async function updateMemberDesignation(params: {
  householdId: string;
  userId: string;
  designation: string;
}): Promise<void> {
  const sb = getSupabaseClient();
  const { error } = await sb
    .from('household_members')
    .update({ designation: params.designation.trim() || 'Member' })
    .eq('household_id', params.householdId)
    .eq('user_id', params.userId);
  if (error) {
    throw new Error(error.message ?? 'Unable to update member designation.');
  }
}

export async function leaveHouseholdMember(
  householdId: string,
  userId: string
): Promise<void> {
  const sb = getSupabaseClient();
  const { error } = await sb
    .from('household_members')
    .delete()
    .eq('household_id', householdId)
    .eq('user_id', userId);
  if (error) {
    throw new Error(error.message ?? 'Unable to leave household.');
  }

  // If no members remain, clean up the empty household row
  const { count } = await sb
    .from('household_members')
    .select('user_id', { count: 'exact', head: true })
    .eq('household_id', householdId);

  if (count === 0) {
    await sb.from('households').delete().eq('id', householdId);
  }
}
