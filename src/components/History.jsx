import { useEffect, useState } from 'react'
import { supabase, BUCKET } from '../lib/supabase.js'
import { assess } from '../lib/scoring.js'
import { REGIONS } from './CameraScan.jsx'
import Result from './Result.jsx'
import { Spot, Icon } from './Art.jsx'

function Photos({ photos }) {
  const [urls, setUrls] = useState(null)
  async function show() {
    const entries = await Promise.all(Object.entries(photos).map(async ([k, path]) => {
      const { data } = await supabase.storage.from(BUCKET).createSignedUrl(path, 600)
      return [k, data?.signedUrl]
    }))
    setUrls(Object.fromEntries(entries))
  }
  if (!Object.keys(photos).length) return <p className="mute">Tanpa foto.</p>
  if (!urls) return <button onClick={show}>Lihat foto</button>
  return (
    <div className="thumbs">{REGIONS.filter(([k]) => urls[k]).map(([k, label]) => (
      <figure key={k}><a href={urls[k]} target="_blank" rel="noreferrer"><img src={urls[k]} alt={label} /></a><figcaption>{label}</figcaption></figure>
    ))}</div>
  )
}

export default function History({ patient, onBack }) {
  const [rows, setRows] = useState(null)
  const [msg, setMsg] = useState('')
  useEffect(() => {
    supabase.from('screenings').select('*').eq('patient_id', patient.id).order('created_at', { ascending: false })
      .then(({ data, error }) => error ? setMsg('Gagal memuat: ' + error.message) : setRows(data))
  }, [patient.id])

  return (
    <>
      <div className="appbar"><button className="round" aria-label="Kembali" onClick={onBack}><Icon name="back" /></button><h1>Riwayat {patient.code}</h1></div>
      {msg && <p className="alert">{msg}</p>}
      {rows?.length === 0 && <div className="empty"><Spot kind="hasil" /><p>Belum ada skrining.</p></div>}
      {rows?.map((s) => {
        const r = assess({ a: s.answers, cods: s.cods, lab: s.lab, vol: s.saliva_ml === null ? '' : String(s.saliva_ml), min: s.minutes })
        return (
          <details className={'card ' + r.level} key={s.id}>
            <summary>{new Date(s.created_at).toLocaleString('id-ID')} · {s.title}</summary>
            <Result r={r} />
            <Photos photos={s.photos || {}} />
          </details>
        )
      })}
    </>
  )
}
