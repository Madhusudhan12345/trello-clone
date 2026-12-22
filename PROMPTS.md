# Prompt history and debugging log (Task 1)

## Major prompts
1. **Build request:** asked for a simplified full stack Trello clone with authentication, board create/edit/delete, cards inside lists, drag and drop between columns, search and filter, a responsive UI, and persistent storage (Supabase, Firebase, PostgreSQL or MongoDB).
   - Outcome: React + Vite frontend with Supabase Auth and PostgreSQL, delivered as a project folder with `schema.sql`.
2. **Setup help:** asked how to unzip, install and fill in the Supabase URL and key, step by step in CMD.
3. **Deployment help:** asked how to push to GitHub and deploy on Vercel.

## Debugging steps
| Problem | Cause | Fix |
|---|---|---|
| `tar: Error opening archive` | The download was already an extracted folder | Used `cd /d` into the folder instead of `tar` |
| "Could not find the table public.boards" | `schema.sql` had not been run in Supabase | Ran the SQL in Supabase SQL Editor (the script also reloads the schema cache) |
| Refresh returned to the boards list | Open board was only kept in React state | Stored the board id in `location.hash` and rebuilt state from it |
| `git push`: repository not found | Repo did not exist on the GitHub account | Created `trello-clone` on GitHub, then pushed |
| Blank page on Vercel | `Invalid supabaseUrl: Must be a valid HTTP or HTTPS URL` | Environment variable `VITE_SUPABASE_URL` was wrong; corrected it to the `https://...supabase.co` URL and redeployed |

## Notes
Vite reads `VITE_` variables at build time, so changing them in Vercel only takes effect after a redeploy.
