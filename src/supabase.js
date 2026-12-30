import { createClient } from '@supabase/supabase-js'

// The login is kept in sessionStorage, so it lasts for this tab only.
// A new tab or window starts logged out and shows the login page.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_KEY,
  { auth: { storage: window.sessionStorage } }
)

// Runs a query; shows the error and returns null if it fails.
export async function run(query) {
  const { data, error } = await query
  if (error) { alert(error.message); return null }
  return data ?? true
}
