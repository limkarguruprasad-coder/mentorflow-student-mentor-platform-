import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const fallbackMentors = [
  { id: 'm1', name: 'Maya Chen', role: 'Senior Full-stack Engineer', tags: ['Python', 'FastAPI', 'React'], rating: '4.9', sessions: '128', initials: 'MC', color: 'coral', available: 'Today, 6:30 PM' },
  { id: 'm2', name: 'Arjun Mehta', role: 'Backend & Systems Mentor', tags: ['Python', 'PostgreSQL', 'AWS'], rating: '5.0', sessions: '86', initials: 'AM', color: 'blue', available: 'Tomorrow, 10:00 AM' },
  { id: 'm3', name: 'Sofia Williams', role: 'Product-minded Frontend Dev', tags: ['React', 'TypeScript', 'UX'], rating: '4.8', sessions: '104', initials: 'SW', color: 'gold', available: 'Today, 8:00 PM' },
]

function Icon({ children }) { return <span className="icon" aria-hidden="true">{children}</span> }

function App() {
  const [activeTab, setActiveTab] = useState('Overview')
  const [modal, setModal] = useState(null)
  const [mentors, setMentors] = useState(fallbackMentors)
  const [booking, setBooking] = useState(false)
  const [bookingMessage, setBookingMessage] = useState('')
  const [search, setSearch] = useState('')
  useEffect(() => { fetch(`${API_URL}/api/mentors`).then(response => response.ok ? response.json() : Promise.reject()).then(setMentors).catch(() => {}) }, [])
  const requestSession = async mentor => {
    setBooking(true)
    try {
      const response = await fetch(`${API_URL}/api/sessions`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ mentor_id: mentor.id, student_name: 'Bhakti Kumar', topic: `Mentoring with ${mentor.name}` }) })
      if (!response.ok) throw new Error('Unable to create session')
      setBookingMessage('Session request sent. Your mentor will be notified.')
    } catch { setBookingMessage('Demo mode: session request recorded locally.') }
    setBooking(false)
  }
  const filtered = mentors.filter(m => `${m.name} ${m.role} ${m.tags.join(' ')}`.toLowerCase().includes(search.toLowerCase()))

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#top"><span className="brand-mark">✦</span><span>mentor<span className="brand-accent">flow</span></span></a>
      <nav className="main-nav">{['Overview', 'Find a mentor', 'My sessions'].map(item => <button key={item} className={activeTab === item ? 'nav-link active' : 'nav-link'} onClick={() => setActiveTab(item)}>{item}</button>)}</nav>
      <div className="header-actions"><button className="icon-button" aria-label="Notifications">♧<i /></button><button className="avatar small">BK</button><span className="user-name">Bhakti Kumar</span><span className="chevron">⌄</span></div>
    </header>

    <main id="top">
      <section className="hero wrap">
        <div className="hero-copy"><p className="eyebrow"><span className="pulse" /> YOUR LEARNING SPACE</p><h1>Build better.<br /><em>Learn together.</em></h1><p className="hero-text">The right mentor can turn a hard problem into your next breakthrough. Find yours, pair up, and make meaningful progress.</p><div className="hero-buttons"><button className="primary" onClick={() => document.getElementById('mentors').scrollIntoView({behavior:'smooth'})}>Find a mentor <span>→</span></button><button className="text-button" onClick={() => setModal('session')}>View my sessions <span>↗</span></button></div><div className="trust-row"><div className="mini-avatars"><span>MC</span><span>AM</span><span>SW</span><span>+</span></div><span>Join <strong>2,400+</strong> learners growing every day</span></div></div>
        <div className="hero-art"><div className="grid-lines" /><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="art-card note-card"><span className="note-icon">✦</span><div><small>YOUR NEXT STEP</small><strong>Ship the project.</strong></div></div><div className="art-card mentor-card"><div className="avatar avatar-art coral">MC</div><div><small>MENTORING WITH</small><strong>Maya Chen</strong><span className="online"><i /> Available today</span></div><span className="arrow-circle">↗</span></div><div className="art-sticker">DO<br /><b>THE<br />WORK</b></div></div>
      </section>

      <section className="stats wrap"><div><strong>2,400+</strong><span>Active learners</span></div><div><strong>180+</strong><span>Expert mentors</span></div><div><strong>4.9/5</strong><span>Average rating</span></div><div><strong>12k+</strong><span>Sessions completed</span></div></section>

      <section className="content-section wrap" id="mentors"><div className="section-heading"><div><p className="eyebrow">CURATED FOR YOU</p><h2>Find your person.</h2></div><button className="outline-button" onClick={() => setModal('all')}>View all mentors <span>→</span></button></div><div className="filters"><div className="search"><span>⌕</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by skill, role or name" /></div><button className="filter-button">All skills <span>⌄</span></button><button className="filter-button">Availability <span>⌄</span></button></div><div className="mentor-grid">{filtered.map(mentor => <article className="mentor-tile" key={mentor.name}><div className="tile-top"><div className={`avatar large ${mentor.color}`}>{mentor.initials}</div><span className="bookmark">♡</span></div><h3>{mentor.name}</h3><p>{mentor.role}</p><div className="tag-row">{mentor.tags.map(tag => <span key={tag}>{tag}</span>)}</div><div className="tile-meta"><span>★ <b>{mentor.rating}</b> <small>({mentor.sessions})</small></span><span className="available-dot">● {mentor.available}</span></div><button className="tile-button" onClick={() => setModal(mentor)}>View profile <span>↗</span></button></article>)}</div></section>

      <section className="collab-section"><div className="wrap collab-inner"><div className="collab-copy"><p className="eyebrow">ONE SHARED SPACE</p><h2>Learn by doing,<br /><em>together.</em></h2><p>Every session comes with the tools to make it count. Talk through the problem, write the code, and leave with momentum.</p><div className="feature-list"><div><span>01</span><b>Real-time code editor</b><small>Build side-by-side with your mentor.</small></div><div><span>02</span><b>Video & chat, built in</b><small>No tabs. No friction. Just focus.</small></div></div><button className="dark-button" onClick={() => setModal('session')}>Explore your workspace <span>→</span></button></div><div className="code-window"><div className="window-bar"><span><i /><i /><i /></span><small>mentorflow / session.py</small><span>⌁</span></div><div className="code"><div><span className="line-no">01</span><span className="purple">from</span> fastapi <span className="purple">import</span> FastAPI</div><div><span className="line-no">02</span></div><div><span className="line-no">03</span>app = FastAPI<span className="orange">()</span></div><div><span className="line-no">04</span></div><div><span className="line-no">05</span><span className="purple">@app</span>.get<span className="orange">(</span><span className="green">"/breakthrough"</span><span className="orange">)</span></div><div><span className="line-no">06</span><span className="purple">async def</span> next_step<span className="orange">()</span>:</div><div><span className="line-no">07</span>&nbsp;&nbsp;&nbsp;&nbsp;<span className="purple">return</span> <span className="orange">{`{`}</span></div><div><span className="line-no">08</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="green">"status"</span>: <span className="green">"you've got this"</span></div><div><span className="line-no">09</span>&nbsp;&nbsp;&nbsp;&nbsp;<span className="orange">{`}`}</span></div><div className="cursor-line"><span className="line-no">10</span><span className="cursor" /></div></div><div className="run-status"><span><i /> Session live</span><small>Python 3.12 &nbsp;·&nbsp; FastAPI</small></div></div></div></section>

      <section className="closing wrap"><p className="eyebrow">SMALL STEPS, BIG SHIFTS</p><h2>Where will you go<br />from here?</h2><button className="primary" onClick={() => document.getElementById('mentors').scrollIntoView({behavior:'smooth'})}>Start your next chapter <span>→</span></button></section>
    </main>
    <footer className="footer wrap"><a className="brand" href="#top"><span className="brand-mark">✦</span><span>mentor<span className="brand-accent">flow</span></span></a><span>Made for curious people who keep going.</span><span>© 2024 MentorFlow</span></footer>
    {modal && <div className="modal-backdrop" onClick={() => { setModal(null); setBookingMessage('') }}><div className="modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => { setModal(null); setBookingMessage('') }}>×</button>{modal === 'session' || modal === 'all' ? <><p className="eyebrow">{modal === 'session' ? 'YOUR SESSIONS' : 'THE MENTOR DIRECTORY'}</p><h2>{modal === 'session' ? 'Your next session is waiting.' : 'People worth learning from.'}</h2><p className="modal-copy">This space is ready for your next focused conversation. Choose a mentor above to book a time that works for you.</p><button className="primary" onClick={() => { setModal(null); document.getElementById('mentors').scrollIntoView({behavior:'smooth'}) }}>Browse mentors <span>→</span></button></> : <><div className={`avatar large ${modal.color}`}>{modal.initials}</div><p className="eyebrow">{modal.role}</p><h2>Learn with {modal.name}.</h2><p className="modal-copy">A focused, practical session around {modal.tags.join(', ')}. Next opening: <strong>{modal.available}</strong>.</p>{bookingMessage ? <p className="success-message">✓ {bookingMessage}</p> : <button className="primary" disabled={booking} onClick={() => requestSession(modal)}>{booking ? 'Sending…' : 'Request a session'} <span>→</span></button>}</>}</div></div>}
  </div>
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
