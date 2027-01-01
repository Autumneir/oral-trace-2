import { useEffect, useRef, useState } from 'react'
import { supabase, BUCKET } from '../lib/supabase.js'
import { SYM, RED, OTHER, EXC, CODS, LAB, assess, codsText, flow } from '../lib/scoring.js'
import CameraScan, { REGIONS } from './CameraScan.jsx'
import Result from './Result.jsx'
import { Spot, Avatar } from './Art.jsx'

const ART = ['gejala', 'saliva', 'foto', 'periksa', 'lab', 'hasil']
const STEPS = ['Gejala', 'Saliva', 'Foto mulut', 'Periksa', 'Lab', 'Hasil']

function Timer({ minutes }) {
  const [left, setLeft] = useState(minutes * 60)
  const [end, setEnd] = useState(null)
  useEffect(() => {
    if (!end) return
    const id = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000))
      setLeft(s)
      if (!s) { setEnd(null); navigator.vibrate?.(500) }
    }, 250)
    return () => clearInterval(id)
  }, [end])
  return (
    <div className="row">
      <span className="big">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
      <button className="go" onClick={() => end ? setEnd(null) : (setEnd(Date.now() + (left || minutes * 60) * 1000))}>{end ? 'Jeda' : 'Mulai'}</button>
      <button onClick={() => { setEnd(null); setLeft(minutes * 60) }}>Atur ulang</button>
    </div>
  )
}

export default function Screening({ patient, userId, onDone, onCancel }) {
  const id = useRef(crypto.randomUUID())
  const [step, setStep] = useState(0)
  const [S, setS] = useState({ a: {}, cods: [], lab: {}, vol: '', min: 5 })
  const [photos, setPhotos] = useState({})
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [leaving, setLeaving] = useState(false)
  const r = assess(S)
  useEffect(() => {
    document.querySelector('.steps [aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [step])

  useEffect(() => {
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  const setA = (k, v) => setS((s) => ({ ...s, a: { ...s.a, [k]: v } }))
  const go = (n) => { setStep(n); window.scrollTo(0, 0) }

  function setPhoto(region, photo) {
    setPhotos((p) => { if (p[region]) URL.revokeObjectURL(p[region].url); return { ...p, [region]: photo } })
  }

  const checks = (list) => list.map(([k, t]) => (
    <label className="chk" key={k}><input type="checkbox" checked={!!S.a[k]} onChange={(e) => setA(k, e.target.checked)} /><span>{t}</span></label>
  ))

  async function save() {
    setBusy(true); setMsg('')
    try {
      const paths = {}
      for (const [region, photo] of Object.entries(photos)) {
        const path = `${userId}/${patient.id}/${id.current}/${region}.jpg`
        const { error } = await supabase.storage.from(BUCKET).upload(path, photo.blob, { contentType: 'image/jpeg', upsert: true })
        if (error) throw error
        paths[region] = path
      }
      const { error } = await supabase.from('screenings').upsert({
        id: id.current, patient_id: patient.id, answers: S.a, cods: S.cods, lab: S.lab,
        saliva_ml: flow(S.vol, S.min) === null ? null : Number(S.vol), minutes: S.min,
        level: r.level, title: r.title, acr_score: r.score, photos: paths,
      })
      if (error) throw error
      onDone()
    } catch (e) {
      setMsg('Belum tersimpan: ' + e.message + '. Periksa koneksi lalu tekan Simpan lagi.')
      setBusy(false)
    }
  }

  const f = flow(S.vol, S.min)

  return (
    <>
      <div className="appbar"><Avatar sex={patient.sex} /><h1>Pasien {patient.code}</h1></div>
      <div className="progress" role="progressbar" aria-label="Kemajuan skrining" aria-valuemin={1} aria-valuemax={6} aria-valuenow={step + 1}><i style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>
      <nav className="steps">{STEPS.map((l, i) => <button key={l} aria-current={step === i ? 'step' : undefined} onClick={() => go(i)}>{i + 1}. {l}</button>)}</nav>
      <Spot kind={ART[step]} />
      <section>
        {step === 0 && (
          <>
            <h2>Gejala</h2>
            {SYM.map(([k, t]) => (
              <div className="q" key={k}><span>{t}</span><div className="yn">
                <button aria-pressed={S.a[k] === true} onClick={() => setA(k, true)}>Ya</button>
                <button aria-pressed={S.a[k] === false} onClick={() => setA(k, false)}>Tidak</button>
              </div></div>
            ))}
            <h3>Tanda bahaya</h3>{checks(RED)}
            <h3>Keluhan dan faktor lain</h3>{checks(OTHER)}
            <h3>Riwayat penyakit atau pengobatan</h3>{checks(EXC)}
          </>
        )}
        {step === 1 && (
          <>
            <h2>Saliva tanpa stimulasi</h2>
            <p>Pasien tidak makan, minum, merokok, atau sikat gigi 1 jam sebelumnya. Duduk tegak, kepala sedikit menunduk, saliva dibiarkan menetes ke wadah berskala.</p>
            <div className="yn">{[5, 15].map((m) => <button key={m} aria-pressed={S.min === m} onClick={() => setS({ ...S, min: m, vol: '' })}>{m} menit</button>)}</div>
            <Timer key={S.min} minutes={S.min} />
            <p className="mute">Timer berulang dari awal jika Anda pindah tahap.</p>
            <label>Volume terkumpul (mL)<input type="number" min="0" step="0.1" inputMode="decimal" value={S.vol} onChange={(e) => setS({ ...S, vol: e.target.value })} /></label>
            {f !== null && <p className="note"><b>{f.toFixed(2)} mL/menit.</b> {f <= 0.1 ? 'Di ambang hiposalivasi (≤0,1).' : 'Di atas ambang 0,1 mL/menit.'}</p>}
          </>
        )}
        {step === 2 && (
          <>
            <h2>Foto rongga mulut</h2>
            <p className="mute">Foto dipakai sebagai dokumentasi untuk penilaian pemeriksa. Aplikasi tidak mendiagnosis dari foto.</p>
            <CameraScan photos={photos} onChange={setPhoto} />
          </>
        )}
        {step === 3 && (
          <>
            <h2>Skala Challacombe</h2>
            <div className="thumbs">{REGIONS.filter(([k]) => photos[k]).map(([k, label]) => (
              <figure key={k}><img src={photos[k].url} alt={label} /><figcaption>{label}</figcaption></figure>
            ))}</div>
            {CODS.map((t, i) => (
              <label className="chk" key={t}><input type="checkbox" checked={S.cods.includes(i)} onChange={(e) => setS({ ...S, cods: e.target.checked ? [...S.cods, i] : S.cods.filter((x) => x !== i) })} /><span>{t}</span></label>
            ))}
            <p className="note"><b>{S.cods.length}/10.</b> {codsText(S.cods.length)}</p>
          </>
        )}
        {step === 4 && (
          <>
            <h2>Hasil pemeriksaan penunjang</h2>
            <p className="mute">Bobot mengikuti kriteria klasifikasi ACR/EULAR 2016.</p>
            {LAB.map(([k, t, w]) => (
              <div className="q" key={k}><span>{t} <b>(+{w})</b></span><div className="yn">
                {[[true, 'Ya'], [false, 'Tidak'], [undefined, 'Belum']].map(([v, l]) => (
                  <button key={l} aria-pressed={r.lab[k] === v} onClick={() => setS((s) => {
                    const lab = { ...s.lab }
                    if (v === undefined) delete lab[k]; else lab[k] = v
                    return { ...s, lab }
                  })}>{l}</button>
                ))}
              </div></div>
            ))}
            {f !== null && <p className="mute">Komponen laju saliva terisi otomatis dari tahap 2.</p>}
          </>
        )}
        {step === 5 && (
          <>
            <Result r={r} />
            <button className="go" disabled={busy} onClick={save}>{busy ? 'Menyimpan…' : 'Simpan hasil'}</button>
            {msg && <p role="alert" className="alert">{msg}</p>}
          </>
        )}
        <div className="row actions">
          {step > 0 && <button onClick={() => go(step - 1)}>Kembali</button>}
          {step < 5 && <button className="go" onClick={() => go(step + 1)}>Lanjut</button>}
          <button onClick={() => leaving ? onCancel() : setLeaving(true)}>{leaving ? 'Tekan lagi: buang isian' : 'Batalkan'}</button>
        </div>
      </section>
    </>
  )
}
