import { codsText } from '../lib/scoring.js'

export default function Result({ r }) {
  return (
    <>
      {r.red.length > 0 && (
        <div className="alert"><b>Tanda bahaya. Rujuk dalam beberapa hari ini, apa pun skornya:</b><ul>{r.red.map((t) => <li key={t}>{t}</li>)}</ul></div>
      )}
      <div className={'verdict ' + r.level}><h3>{r.title}</h3><p>{r.text}</p></div>
      <div className="q"><span>Gejala kering</span><b>{r.yes} dari 5{r.complete ? '' : ' (belum lengkap)'}</b></div>
      <div className="q"><span>Laju saliva</span><b>{r.f === null ? 'Belum diukur' : r.f.toFixed(2) + ' mL/menit'}</b></div>
      <div className="q"><span>Challacombe</span><b>{r.cods ? `${r.cods}/10, ${codsText(r.cods)}` : 'Belum ada tanda dicentang'}</b></div>
      <div className="q"><span>Skor ACR/EULAR</span><b>{r.score} ({r.untested} belum diperiksa)</b></div>
    </>
  )
}
