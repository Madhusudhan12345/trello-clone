import { useEffect, useState } from 'react'
import { supabase, run } from './supabase'
import Board from './Board.jsx'
import Landing from './Landing.jsx'

const COLORS = ['blue', 'purple', 'green', 'orange', 'pink', 'slate']
const TEMPLATES = [
  { id: 'kanban', name: 'Kanban board', text: 'The classic flow from idea to done.', lists: ['To do', 'Doing', 'Done'], color: 'blue' },
  { id: 'project', name: 'Project plan', text: 'Track a project through each stage.', lists: ['Backlog', 'In progress', 'Review', 'Done'], color: 'purple' },
  { id: 'weekly', name: 'Weekly planner', text: 'Plan your week day by day.', lists: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], color: 'green' },
]

const Brand = () => <span className="brand"><span className="logo">T</span>Taskboard</span>

function Tile({ b, onOpen, onStar, onRename, onRemove }) {
  return (
    <article className={`tile ${b.color}`}>
      <button className="tile-open" onClick={() => onOpen(b.id)}>{b.title}</button>
      <div className="tile-actions">
        <button className="star" aria-label={b.starred ? 'Unstar board' : 'Star board'} onClick={() => onStar(b)}>
          {b.starred ? '★' : '☆'}
        </button>
        <button className="link" onClick={() => onRename(b)}>Rename</button>
        <button className="link" onClick={() => onRemove(b)}>Delete</button>
      </div>
    </article>
  )
}

function Boards({ user }) {
  const [boards, setBoards] = useState([])
  const [view, setView] = useState('boards')
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)
  // The open board's id is kept in the address bar, so it survives a refresh.
  const [openId, setOpenId] = useState(window.location.hash.slice(1))
  const open = boards.find(b => b.id === openId)

  const load = async () => {
    const data = await run(supabase.from('boards').select('*').order('created_at'))
    if (data) setBoards(data)
  }
  useEffect(() => { if (!openId) load() }, [openId])
  useEffect(() => { if (openId && !boards.length) load() }, [])

  useEffect(() => {
    const sync = () => setOpenId(window.location.hash.slice(1))
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  // The board page takes on the board's colour.
  useEffect(() => {
    document.body.dataset.theme = open?.color || 'blue'
    return () => { document.body.dataset.theme = 'blue' }
  }, [open?.color])

  const show = id => {
    window.location.hash = id
    if (id) supabase.from('boards').update({ last_opened: new Date().toISOString() }).eq('id', id).then(() => {})
  }

  async function create(title, color, lists = []) {
    const board = await run(supabase.from('boards').insert({ title, color }).select().single())
    if (!board || board === true) return null
    if (lists.length) {
      // Separate timestamps keep the lists in order.
      await run(supabase.from('lists').insert(lists.map((t, i) => ({
        board_id: board.id, title: t, created_at: new Date(Date.now() + i * 1000).toISOString(),
      }))))
    }
    await load()
    return board
  }
  async function submitNew(e) {
    e.preventDefault()
    const f = new FormData(e.target)
    const title = String(f.get('title')).trim()
    if (!title) return
    const tpl = TEMPLATES.find(t => t.id === f.get('template'))
    const b = await create(title, f.get('color'), tpl?.lists)
    if (b) { setCreating(false); show(b.id) }
  }
  async function fromTemplate(t) {
    const b = await create(t.name, t.color, t.lists)
    if (b) show(b.id)
  }
  async function star(b) {
    if (await run(supabase.from('boards').update({ starred: !b.starred }).eq('id', b.id))) load()
  }
  async function rename(b) {
    const title = prompt('Board name', b.title)?.trim()
    if (title && await run(supabase.from('boards').update({ title }).eq('id', b.id))) load()
  }
  async function remove(b) {
    if (confirm(`Delete "${b.title}" and all its cards?`) &&
        await run(supabase.from('boards').delete().eq('id', b.id))) load()
  }

  const found = boards.filter(b => b.title.toLowerCase().includes(query.toLowerCase()))
  const starred = found.filter(b => b.starred)
  const recent = found.filter(b => b.last_opened)
    .sort((a, b) => new Date(b.last_opened) - new Date(a.last_opened)).slice(0, 4)
  const tile = b => <Tile key={b.id} b={b} onOpen={show} onStar={star} onRename={rename} onRemove={remove} />

  return (
    <>
      <header>
        <button className="link" onClick={() => show('')}><Brand /></button>
        {!open && <input className="hsearch" type="search" placeholder="Search boards"
          value={query} onChange={e => setQuery(e.target.value)} />}
        <button className="link" onClick={() => supabase.auth.signOut()}>Log out</button>
      </header>

      {open ? <Board key={open.id} board={open} /> : (
        <div className="home">
          <nav className="side">
            <button className={view === 'boards' ? 'on' : ''} onClick={() => setView('boards')}>▦ Boards</button>
            <button className={view === 'templates' ? 'on' : ''} onClick={() => setView('templates')}>❏ Templates</button>
            <p className="who">{user.email}</p>
          </nav>

          <div className="content">
            {view === 'boards' ? (
              <>
                {starred.length > 0 && (
                  <div className="home-section"><h2>★ Starred boards</h2><div className="tiles">{starred.map(tile)}</div></div>
                )}
                {recent.length > 0 && (
                  <div className="home-section"><h2>Recently viewed</h2><div className="tiles">{recent.map(tile)}</div></div>
                )}
                <div className="home-section">
                  <h2>Your boards</h2>
                  <div className="tiles">
                    {found.map(tile)}
                    {creating ? (
                      <form className="tile new" onSubmit={submitNew}>
                        <input name="title" placeholder="Board title" autoFocus required />
                        <div className="swatches">
                          {COLORS.map(c => (
                            <label key={c} className={`swatch ${c}`}>
                              <input type="radio" name="color" value={c} defaultChecked={c === 'blue'} aria-label={c} />
                            </label>
                          ))}
                        </div>
                        <select name="template" defaultValue="">
                          <option value="">Empty board</option>
                          {TEMPLATES.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                        <div className="row">
                          <button>Create</button>
                          <button type="button" className="link" onClick={() => setCreating(false)}>Cancel</button>
                        </div>
                      </form>
                    ) : (
                      <button className="tile create" onClick={() => setCreating(true)}>+ Create new board</button>
                    )}
                  </div>
                  {!boards.length && <p className="hint">No boards yet. Create one or start from a template.</p>}
                </div>
              </>
            ) : (
              <div className="home-section">
                <h2>Templates</h2>
                <p className="hint">Start with a ready-made layout.</p>
                <div className="tiles">
                  {TEMPLATES.map(t => (
                    <article key={t.id} className={`tile tpl ${t.color}`}>
                      <h3>{t.name}</h3>
                      <p>{t.text}</p>
                      <small>{t.lists.join(' · ')}</small>
                      <button className="white" onClick={() => fromTemplate(t)}>Use template</button>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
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
  return session ? <Boards key={session.user.id} user={session.user} /> : <Landing />
}