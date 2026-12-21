import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_KEY
)

// Runs a query; shows the error and returns null if it fails.
export async function run(query) {
  const { data, error } = await query
  if (error) { alert(error.message); return null }
  return data ?? true
}
