\# Taskboard: a simplified Trello clone



\*\*Live demo:\*\* https://trello-clone-ten.vercel.app



A full stack Kanban app modelled on \[Trello](https://trello.com/). Users sign up, create boards, add lists and cards, and drag cards between lists. Everything is stored in PostgreSQL.



\## Screenshots



| | |

|---|---|

| !\[Login page](screenshots/t1-login.png) | !\[Board](screenshots/t1-board.png) |

| !\[Add, delete and drag cards](screenshots/t1-add-delete-drag.png) | !\[Delete cards](screenshots/t1-delete-cards.png) |

| !\[Drag cards](screenshots/t1-drag-cards.png) | !\[Mobile view](screenshots/t1-mobile.jpeg) |



\## Features



\*\*Required\*\*

\- Email and password authentication (Supabase Auth)

\- Create, rename and delete boards

\- Create and delete lists inside a board

\- Create, edit (title, description, priority) and delete cards

\- Drag and drop cards between lists, with the order saved

\- Search by text and filter by priority

\- Responsive layout for mobile and desktop

\- Persistent storage in PostgreSQL (Supabase)



\*\*Extras, inspired by Trello's home page\*\*

\- Landing page with a phone mockup and a features section

\- Home page with a sidebar, \*\*Starred boards\*\*, \*\*Recently viewed\*\* and \*\*Your boards\*\*

\- Star boards, and search across all boards from the top bar

\- Board colours: each board has a colour, and its page takes on that colour

\- Templates (Kanban, Project plan, Weekly planner) that create a board with ready-made lists



\## Architecture overview



```

Browser (React + Vite, hosted on Vercel)

&#x20;  |  supabase-js (HTTPS, user's JWT)

&#x20;  v

Supabase

&#x20;  |- Auth: sign up, log in, sessions

&#x20;  '- PostgreSQL + Row Level Security: boards -> lists -> cards

```



\- \*\*Frontend:\*\* React 18 and Vite. `@hello-pangea/dnd` handles drag and drop (mouse, touch and keyboard).

\- \*\*Backend:\*\* Supabase. The browser talks to the database directly; there is no custom server.

\- \*\*Security:\*\* Row Level Security policies on every table let a user read and write only their own rows. The browser only holds the publishable key.

\- \*\*Data model:\*\* `boards` (title, colour, starred, last opened) -> `lists` -> `cards` (title, description, priority, `position`). `position` is a float, so a moved card gets the midpoint between its neighbours and no other rows need updating.

\- \*\*State:\*\* every change is written to the database, then the board is reloaded. Dragging updates the screen first and the database state replaces it if the write fails.

\- \*\*Routing:\*\* the open board's id lives in the URL hash, so a refresh stays on the same board.



\### Project structure



```

src/

&#x20; App.jsx        home page: boards, stars, templates, create board

&#x20; Landing.jsx    logged-out landing page and sign up / log in

&#x20; Board.jsx      lists, cards, drag and drop, search and filter

&#x20; supabase.js    Supabase client and a small error helper

&#x20; \*.css          styles (style, home, landing, crisp)

schema.sql       tables and Row Level Security policies

```



\## Setup



1\. Create a project at supabase.com and run `schema.sql` in the SQL Editor.

2\. In Supabase, go to Authentication and turn off "Confirm email" for local testing.

3\. Run in CMD:



```cmd

git clone https://github.com/Madhusudhan12345/trello-clone.git

cd trello-clone

copy .env.example .env

notepad .env

npm install

npm run dev

```



4\. In `.env`, set `VITE\_SUPABASE\_URL` (Project URL) and `VITE\_SUPABASE\_KEY` (publishable key), then open http://localhost:5173.



\## Deployment (Vercel)



Import the repo, add the same two environment variables as the \*\*Config\*\* type (not Secret), deploy, then set the Vercel URL as the Site URL in Supabase under Authentication > URL Configuration. Vite reads `VITE\_` variables at build time, so redeploy after changing them.



\## Known limits



No board sharing, live sync between devices, or list reordering. Dragging is paused while a search or filter is active, so card positions stay correct.

