import { useEffect, useState } from 'react'
import { supabase, run } from './supabase'
import Board from './Board.jsx'

function Auth() {
  const [signup, setSignup] = useState(false)
  const [msg, setMsg] = useState('')

  async function submit(e) {
    e.preventDefault()
    const creds = Object.fromEntries(new FormData(e.target))
    const { data, error } = signup
      ? await supabase.auth.signUp(creds)
      : await supabase.auth.signInWithPassword(creds)
    if (error) setMsg(error.message)
    else if (signup && !data.session) setMsg('Check your email to confirm your account.')
  }

  return (
    <form className="auth" onSubmit={submit}>
      <h1>Taskboard</h1>
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" minLength="6" required />
      <button>{signup ? 'Create account' : 'Log in'}</button>
      <button type="button" className="link" onClick={() => { setSignup(!signup); setMsg('') }}>
        {signup ? 'I already have an account' : 'Create a new account'}
      </button>
      {msg && <p role="alert">{msg}</p>}
    </form>
  )
}

function Boards() {
  const [boards, setBoards] = useState([])
  const [open, setOpen] = useState(null)

  const load = async () => {
    const data = await run(supabase.from('boards').select('*').order('created_at'))
    if (data) setBoards(data)
  }
  useEffect(() => { load() }, [])

  async function add(e) {
    e.preventDefault()
    const form = e.target
    const title = form.title.value.trim()
    if (title && await run(supabase.from('boards').insert({ title }))) { form.reset(); load() }
  }
  async function rename(b) {
    const title = prompt('Board name', b.title)?.trim()
    if (title && await run(supabase.from('boards').update({ title }).eq('id', b.id))) load()
  }
  async function remove(b) {
    if (confirm(`Delete "${b.title}" and all its cards?`) &&
        await run(supabase.from('boards').delete().eq('id', b.id))) load()
  }

  return (
    <>
      <header>
        <button className="link" onClick={() => setOpen(null)}>Taskboard</button>
        <button className="link" onClick={() => supabase.auth.signOut()}>Log out</button>
      </header>
      {open ? <Board key={open.id} board={open} /> : (
        <main>
          <h1>Your boards</h1>
          <form className="row" onSubmit={add}>
            <input name="title" placeholder="New board name" required />
            <button>Create board</button>
          </form>
          <div className="boards">
            {boards.map(b => (
              <article key={b.id}>
                <button className="open" onClick={() => setOpen(b)}>{b.title}</button>
                <button className="link" onClick={() => rename(b)}>Rename</button>
                <button className="link" onClick={() => remove(b)}>Delete</button>
              </article>
            ))}
          </div>
          {!boards.length && <p>No boards yet. Name one above to start.</p>}
        </main>
      )}
    </>
  )
}

export default function App() {
  const [session, setSession] = useState(null)
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  return session ? <Boards key={session.user.id} /> : <Auth />
}
