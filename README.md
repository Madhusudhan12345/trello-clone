# Taskboard: a simplified Trello clone

**Live demo:** https://trello-clone-ten.vercel.app

A full stack Kanban app. Users sign up, create boards, add lists and cards, and drag cards between lists. Everything is stored in PostgreSQL.

## Features
- Email and password authentication (Supabase Auth)
- Create, rename and delete boards
- Create and delete lists inside a board
- Create, edit (title, description, priority) and delete cards
- Drag and drop cards between lists, with the order saved
- Search by text and filter by priority
- Responsive layout: lists sit side by side on desktop and stack on mobile
- Persistent storage in PostgreSQL (Supabase)

## Architecture overview
```
Browser (React + Vite, hosted on Vercel)
   |  supabase-js (HTTPS, user's JWT)
   v
Supabase
   |- Auth: sign up, log in, sessions
   '- PostgreSQL + Row Level Security: boards -> lists -> cards
```
- **Frontend:** React 18, Vite, `@hello-pangea/dnd` for drag and drop (mouse, touch, keyboard).
- **Backend:** Supabase. The browser talks to the database directly; there is no custom server.
- **Security:** Row Level Security policies on every table allow a user to read and write only their own rows. The browser only holds the publishable key.
- **Data model:** `boards` (one user, many lists) -> `lists` (many cards) -> `cards` (`position` is a float, so a moved card gets the midpoint between its neighbours and no other rows need updating).
- **State:** every change is written to the database, then the board is reloaded. Dragging updates the screen first and rolls back to the database state if the write fails.
- **Routing:** the open board's id lives in the URL hash, so a refresh stays on the same board.

## Setup
1. Create a project at supabase.com and run `schema.sql` in the SQL Editor.
2. In Supabase, go to Authentication and turn off "Confirm email" for local testing.
3. Run in CMD:
```cmd
git clone https://github.com/Madhusudhan12345/trello-clone.git
cd trello-clone
copy .env.example .env
notepad .env
npm install
npm run dev
```
4. In `.env`, set `VITE_SUPABASE_URL` (Project URL) and `VITE_SUPABASE_KEY` (publishable key), then open http://localhost:5173.

## Deployment (Vercel)
Import the repo, add the same two environment variables, deploy, then set the Vercel URL as the Site URL in Supabase Authentication > URL Configuration. Redeploy after changing variables.

## Known limits
No board sharing, live sync between devices, or list reordering. Dragging is paused while a search or filter is active, so card positions stay correct.
