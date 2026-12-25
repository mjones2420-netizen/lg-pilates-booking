// Shared by the Edge Functions that only an admin may call (stripe-refund,
// send-email). The admin_users table is the single list of who is an admin
// (#138): the RLS policies and these functions both ask is_admin().
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Runs is_admin() as the caller, so auth.uid() is the owner of `token`.
// Fails closed: any error counts as "not an admin".
export async function isAdminToken(supabaseUrl: string, apiKey: string, token: string): Promise<boolean> {
  const callerClient = createClient(supabaseUrl, apiKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await callerClient.rpc("is_admin");
  if (error) console.error("is_admin check failed:", error);
  return !error && data === true;
}
