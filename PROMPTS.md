# Prompt history and debugging log (Task 1: Taskboard)

AI assistant used: Claude (Anthropic). Prompts are paraphrased; each one is followed by what it produced.

## Major prompts

| # | Prompt (paraphrased) | Result |
|---|---|---|
| 1 | Build a simplified full stack Trello clone with authentication, board create/edit/delete, cards inside lists, drag and drop between columns, search and filter, a responsive UI, and persistent storage in Supabase, Firebase, PostgreSQL or MongoDB. | React + Vite frontend with Supabase Auth and PostgreSQL, Row Level Security, and a `schema.sql`. |
| 2 | Guide me step by step in CMD to unzip, install, connect Supabase and run the app. | Exact commands for install, `.env` values and `npm run dev`. |
| 3 | The board page goes back to the boards list when I refresh. | The open board's id is kept in the URL hash, so a refresh stays on the same board. |
| 4 | How do I push to GitHub and deploy to Vercel? | Git commands, Vercel import, environment variables and the Supabase Site URL setting. |
| 5 | Make the UI look like Trello (shared screenshots of trello.com and a Trello board). | Gradient theme, grey lists with card labels, a landing page with a phone mockup, and a home page with a sidebar, starred and recent boards, colours and templates. |
| 6 | Make the fonts sharper and bolder. | Plus Jakarta Sans, heavier headings and buttons, darker text, crisper input borders. |
| 7 | Write the README with an architecture overview and setup steps, and a prompt history. | `README.md`, `schema.sql` and this file. |

## Debugging steps

| Problem | Cause | Fix |
|---|---|---|
| `tar: Error opening archive` | The download was already an extracted folder. | Used `cd /d` into the folder and skipped `tar`. |
| "Could not find the table public.boards" | `schema.sql` had not been run in Supabase. | Ran the SQL in the Supabase SQL Editor. The script ends with `notify pgrst, 'reload schema'`. |
| Refresh returned to the boards list | The open board was only kept in React state. | Stored the board id in `location.hash` and rebuilt state from it. |
| `git push`: repository not found | The repo did not exist on the GitHub account. | Created `trello-clone` on GitHub, then pushed. |
| Blank page on Vercel | Browser console showed `Invalid supabaseUrl: Must be a valid HTTP or HTTPS URL`. | The `VITE_SUPABASE_URL` value was wrong. Vercel had saved it as a **Secret**, which cannot carry a `VITE_` name. Deleted it, added both variables again as **Config**, then redeployed. |
| Sign-up only said "Check your email" | The email was already registered, and the old password was forgotten. | Deleted that user in Supabase Authentication > Users, turned off Confirm email, set the Site URL, and signed up again. |
| Board showed empty lists | A search term and the Low priority filter were both active, so nothing matched. | Cleared the search box and set the filter to All priorities. |
| New board name box squeezed on phones | The row had no wrapping on narrow screens. | Added `flex-wrap` and a minimum input width in the mobile media query. |
| `Ctrl + Shift + M` opened the Chrome profile menu | The developer panel was not focused. | Opened the panel, then used the device toolbar icon in it. |
| Screenshots disappeared after `git rm -r screenshots` | The command deletes local files as well as repo files. | Restored them with `git checkout HEAD~1 -- screenshots` and fixed a mistyped `.pn` extension. |
| README showed backslashes and blank lines on GitHub | The text was copied from rendered chat output, which escaped the markdown. | Delivered the README as a file and copied it into the repo with the `copy` command. |

## What I learned

- Vite reads `VITE_` variables at build time, so a redeploy is needed after changing them in Vercel.
- Row Level Security keeps each user's boards private even though the browser talks to the database directly.
- Check every row of an automated test (sign-up, drag, refresh) on the live site, not only on localhost.
