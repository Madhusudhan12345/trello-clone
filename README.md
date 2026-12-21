# Taskboard: a simplified Trello clone

React + Vite, Supabase (Auth + PostgreSQL with row level security), @hello-pangea/dnd.

## Features
Email/password auth; create, rename, delete boards; lists and cards (create, edit, delete);
drag and drop with saved order; search and priority filter; mobile and desktop layouts.

## Setup
1. Create a Supabase project and run `schema.sql` in the SQL Editor.
2. `copy .env.example .env` and add your project URL and publishable key.
3. `npm install` then `npm run dev`.
