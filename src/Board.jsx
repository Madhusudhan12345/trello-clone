import { useEffect, useState } from 'react'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import { supabase, run } from './supabase'

export default function Board({ board }) {
  const [lists, setLists] = useState([])
  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState('')
  const [editing, setEditing] = useState(null)
  const filtering = search !== '' || priority !== ''

  const load = async () => {
    const data = await run(supabase.from('lists').select('*, cards(*)')
      .eq('board_id', board.id).order('created_at'))
    if (data) setLists(data.map(l => ({ ...l, cards: l.cards.sort((a, b) => a.position - b.position) })))
  }
  useEffect(() => { load() }, [])

  // Every write reloads the board so the screen matches the database.
  const save = async query => { await run(query); await load() }

  function addList(e) {
    e.preventDefault()
    const title = e.target.title.value.trim()
    if (title) save(supabase.from('lists').insert({ board_id: board.id, title }))
    e.target.reset()
  }
  function addCard(e, list) {
    e.preventDefault()
    const title = e.target.title.value.trim()
    const position = (list.cards.at(-1)?.position ?? 0) + 1
    if (title) save(supabase.from('cards').insert({ list_id: list.id, title, position }))
    e.target.reset()
  }
  function saveCard(e) {
    e.preventDefault()
    const values = Object.fromEntries(new FormData(e.target))
    save(supabase.from('cards').update(values).eq('id', editing.id))
    setEditing(null)
  }

  function onDragEnd({ source, destination, draggableId }) {
    if (!destination) return
    if (source.droppableId === destination.droppableId && source.index === destination.index) return
    const next = lists.map(l => ({ ...l, cards: [...l.cards] }))
    const from = next.find(l => l.id === source.droppableId)
    const to = next.find(l => l.id === destination.droppableId)
    const [card] = from.cards.splice(source.index, 1)
    const before = to.cards[destination.index - 1]?.position
    const after = to.cards[destination.index]?.position
    const position = before === undefined ? (after ?? 1) - 1
      : after === undefined ? before + 1 : (before + after) / 2
    const changes = { list_id: to.id, position }
    to.cards.splice(destination.index, 0, { ...card, ...changes })
    setLists(next) // move instantly, then persist
    save(supabase.from('cards').update(changes).eq('id', draggableId))
  }

  const matches = c => (!priority || c.priority === priority) &&
    `${c.title} ${c.description}`.toLowerCase().includes(search.toLowerCase())

  return (
    <main>
      <h1>{board.title}</h1>
      <div className="row">
        <input type="search" placeholder="Search cards" value={search} onChange={e => setSearch(e.target.value)} />
        <select value={priority} onChange={e => setPriority(e.target.value)} aria-label="Filter by priority">
          <option value="">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>
      {filtering && <p>Clear search and filter to drag cards.</p>}

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="columns">
          {lists.map(list => (
            <section key={list.id}>
              <div className="row between">
                <h2>{list.title}</h2>
                <button className="link" onClick={() => confirm(`Delete list "${list.title}"?`) &&
                  save(supabase.from('lists').delete().eq('id', list.id))}>Delete</button>
              </div>
              <Droppable droppableId={list.id}>
                {p => (
                  <ul ref={p.innerRef} {...p.droppableProps}>
                    {list.cards.filter(matches).map((c, i) => (
                      <Draggable key={c.id} draggableId={c.id} index={i} isDragDisabled={filtering}>
                        {d => (
                          <li ref={d.innerRef} {...d.draggableProps} {...d.dragHandleProps}
                              className={c.priority} onClick={() => setEditing(c)}
                              onKeyDown={e => e.key === 'Enter' && setEditing(c)}>
                            {c.title}
                            <small>{c.priority} priority</small>
                          </li>
                        )}
                      </Draggable>
                    ))}
                    {p.placeholder}
                  </ul>
                )}
              </Droppable>
              <form className="row" onSubmit={e => addCard(e, list)}>
                <input name="title" placeholder="New card" required />
                <button>Add</button>
              </form>
            </section>
          ))}
          <form className="add-list" onSubmit={addList}>
            <input name="title" placeholder="New list (e.g. To do)" required />
            <button>Add list</button>
          </form>
        </div>
      </DragDropContext>

      {editing && (
        <div className="overlay">
          <form className="modal" onSubmit={saveCard}>
            <h2>Edit card</h2>
            <input name="title" defaultValue={editing.title} required />
            <textarea name="description" rows="5" placeholder="Description" defaultValue={editing.description} />
            <select name="priority" defaultValue={editing.priority}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <button>Save card</button>
            <button type="button" className="link" onClick={() => setEditing(null)}>Cancel</button>
            <button type="button" className="link" onClick={() => {
              if (confirm('Delete this card?')) {
                save(supabase.from('cards').delete().eq('id', editing.id))
                setEditing(null)
              }
            }}>Delete card</button>
          </form>
        </div>
      )}
    </main>
  )
}
