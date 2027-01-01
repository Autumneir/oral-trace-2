import { useState } from 'react'
import { QUIZ } from '../lib/scoring.js'
import { Spot } from './Art.jsx'

export default function Quiz() {
  const [ans, setAns] = useState({})
  return (
    <section>
      <Spot kind="gejala" />
      <h2 className="center">Mitos atau fakta?</h2>
      {QUIZ.map(([t, a, why], i) => (
        <div key={t}>
          <div className="q"><span>{t}</span><div className="yn">
            <button aria-pressed={ans[i] === true} onClick={() => setAns({ ...ans, [i]: true })}>Fakta</button>
            <button aria-pressed={ans[i] === false} onClick={() => setAns({ ...ans, [i]: false })}>Mitos</button>
          </div></div>
          {ans[i] !== undefined && <p className="note">{ans[i] === a ? '✓ Tepat. ' : '✗ Belum tepat. '}{why}</p>}
        </div>
      ))}
      <p><b>Benar: {QUIZ.filter((q, i) => ans[i] === q[1]).length} dari {QUIZ.length}</b></p>
    </section>
  )
}
