import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase.js'
import Login from './components/Login.jsx'
import Patients from './components/Patients.jsx'
import Screening from './components/Screening.jsx'
import History from './components/History.jsx'
import Quiz from './components/Quiz.jsx'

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

  return (
    <main>
      <header>
        <h1>ORAL <span>TRACE</span></h1>
        <p className="mute">Alat bantu skrining, bukan alat diagnosis.</p>
      </header>
      {!session ? <Login /> : (
        <>
          {page.name !== 'screening' && (
            <nav>
              <button aria-current={page.name === 'patients' ? 'page' : undefined} onClick={() => go('patients')}>Pasien</button>
              <button aria-current={page.name === 'quiz' ? 'page' : undefined} onClick={() => go('quiz')}>Edukasi</button>
              <button onClick={() => supabase.auth.signOut()}>Keluar</button>
            </nav>
          )}
          {page.name === 'patients' && <Patients onScreen={(p) => go('screening', p)} onHistory={(p) => go('history', p)} />}
          {page.name === 'screening' && <Screening patient={page.patient} userId={session.user.id} onDone={() => go('history', page.patient)} onCancel={() => go('patients')} />}
          {page.name === 'history' && <History patient={page.patient} onBack={() => go('patients')} />}
          {page.name === 'quiz' && <Quiz />}
        </>
      )}
    </main>
  )
}
