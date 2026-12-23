import { useEffect, useState } from 'react'
import { supabase } from './supabase'

const FEATURES = [
  { title: 'Boards', text: 'Keep every project in one place. A board holds lists, and lists hold cards.' },
  { title: 'Cards', text: 'Add details, set a priority and drag work from to-do to done.' },
  { title: 'Search', text: 'Find any card in seconds with search and priority filters.' },
]

const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

export default function Landing() {
  const [signup, setSignup] = useState(true)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    document.body.dataset.theme = 'light'
    return () => { document.body.dataset.theme = 'blue' }
  }, [])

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
    <>
      <nav className="topnav">
        <span className="brand"><span className="logo">T</span>Taskboard</span>
        <div className="menu">
          <button onClick={() => go('features')}>Features</button>
          <button onClick={() => go('mobile')}>Mobile</button>
        </div>
        <button className="btn-ghost" onClick={() => { setSignup(false); setMsg(''); go('top') }}>Log in</button>
        <button className="btn-main" onClick={() => { setSignup(true); setMsg(''); go('top') }}>Get Taskboard for free</button>
      </nav>

      <div className="land" id="top">
        <div>
          <h1>Capture, organize, and tackle your to-dos from anywhere.</h1>
          <p className="lead">Boards, lists and cards that keep your work in order, saved to the cloud and ready on your phone or your desktop.</p>
          <form className="signup" onSubmit={submit}>
            <input name="email" type="email" placeholder="Email" required />
            <input name="password" type="password" placeholder="Password (6+ characters)" minLength="6" required />
            <button className="cta">{signup ? 'Sign up - it’s free!' : 'Log in'}</button>
            <button type="button" className="link toggle" onClick={() => { setSignup(!signup); setMsg('') }}>
              {signup ? 'I already have an account' : 'Create a new account'}
            </button>
            {msg && <p role="alert">{msg}</p>}
          </form>
        </div>

        <div className="stage" id="mobile" aria-hidden="true">
          <div className="shape orange" />
          <div className="shape purple" />
          <div className="phone">
            <div className="notch" />
            <div className="screen">
              <div className="status"><span>9:41</span><span>●●● ▮</span></div>
              <h3>Launch plan</h3>
              <div className="board-area">
                <div className="mini-list">
                  <b>To do</b>
                  <div className="mc"><i className="lb high" />Write the project brief</div>
                  <div className="mc"><i className="lb medium" />Design the login page</div>
                  <div className="mc"><i className="lb low" />Set up the database</div>
                </div>
                <div className="mini-list">
                  <b>Doing</b>
                  <div className="mc"><i className="lb medium" />Build drag and drop</div>
                </div>
                <div className="addcard">+ Add a card</div>
              </div>
              <div className="tabbar">
                <span>▦<br />Boards</span><span>⌕<br />Search</span><span>☆<br />Starred</span><span>◉<br />Account</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="feats" id="features">
        <h2>Everything you need to stay on track</h2>
        <div className="feat-grid">
          {FEATURES.map(f => (
            <div className="feat" key={f.title}><h3>{f.title}</h3><p>{f.text}</p></div>
          ))}
        </div>
      </div>
    </>
  )
}