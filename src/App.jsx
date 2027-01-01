import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase.js'
import Login from './components/Login.jsx'
import Patients from './components/Patients.jsx'
import Screening from './components/Screening.jsx'
import History from './components/History.jsx'
import Quiz from './components/Quiz.jsx'
import AddPatient from './components/AddPatient.jsx'
import { Hero, Icon } from './components/Art.jsx'

export default function App() {
  const [session, setSession] = useState(undefined)
  const [page, setPage] = useState({ name: 'patients' })

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      if (!s) setPage({ name: 'patients' })
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const go = (name, patient) => { setPage({ name, patient }); window.scrollTo(0, 0) }

  if (!supabase) return <main><section>Isi file <b>.env</b> dengan URL dan publishable key Supabase (lihat README).</section></main>
  if (session === undefined) return <main><p>Memuat…</p></main>

  if (!session) {
    return (
      <main>
        <header className="hero tall">
          <Hero />
          <div className="hero-text"><h1>ORAL TRACE</h1><p>Jejak kesehatan mulut</p></div>
        </header>
        <Login />
        <p className="mute center">Alat bantu skrining, bukan alat diagnosis.</p>
      </main>
    )
  }

  const tabbed = page.name === 'patients' || page.name === 'quiz'
  const tab = (name, icon, label) => (
    <button className="tab" aria-current={page.name === name ? 'page' : undefined} onClick={() => go(name)}><Icon name={icon} />{label}</button>
  )

  return (
    <main className={tabbed ? 'has-tabbar' : undefined}>
      {page.name === 'patients' && <Patients name={session.user.email.split('@')[0]} onAdd={() => go('add')} onScreen={(p) => go('screening', p)} onHistory={(p) => go('history', p)} onLogout={() => supabase.auth.signOut()} />}
      {page.name === 'add' && <AddPatient onBack={() => go('patients')} />}
      {page.name === 'screening' && <Screening patient={page.patient} userId={session.user.id} onDone={() => go('history', page.patient)} onCancel={() => go('patients')} />}
      {page.name === 'history' && <History patient={page.patient} onBack={() => go('patients')} />}
      {page.name === 'quiz' && <Quiz />}
      {tabbed && (
        <nav className="tabbar" aria-label="Menu utama">
          {tab('patients', 'home', 'Beranda')}
          <button className="fab" aria-label="Pasien baru" onClick={() => go('add')}><Icon name="plus" /></button>
          {tab('quiz', 'book', 'Edukasi')}
        </nav>
      )}
    </main>
  )
}
