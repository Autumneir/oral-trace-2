import { useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { Avatar, Icon } from './Art.jsx'

export default function AddPatient({ onBack }) {
  const [form, setForm] = useState({ code: '', age: '', sex: 'P', consent: false })
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  async function add(e) {
    e.preventDefault()
    setMsg(''); setBusy(true)
    const row = { id: crypto.randomUUID(), code: form.code.trim(), age: Number(form.age), sex: form.sex, consent_at: new Date().toISOString() }
    const { error } = await supabase.from('patients').insert(row)
    if (!error) return onBack()
    setBusy(false)
    setMsg(error.code === '23505' ? 'Kode itu sudah dipakai. Gunakan kode lain.' : 'Gagal menyimpan: ' + error.message)
  }

  return (
    <>
      <div className="appbar"><button className="round" aria-label="Kembali" onClick={onBack}><Icon name="back" /></button><h1>Pasien baru</h1></div>
      <div className="center"><Avatar sex={form.sex} /></div>
      <form onSubmit={add} className="stack card">
        <fieldset className="choice">
          <legend>Jenis kelamin</legend>
          {[['P', 'Perempuan'], ['L', 'Laki-laki']].map(([v, l]) => (
            <button type="button" key={v} aria-pressed={form.sex === v} onClick={() => setForm({ ...form, sex: v })}>{l}</button>
          ))}
        </fieldset>
        <label>Kode pasien (jangan nama lengkap)<input required pattern=".*\S.*" value={form.code} onChange={set('code')} placeholder="OT-001" /></label>
        <label>Usia<input type="number" required min="1" max="120" inputMode="numeric" value={form.age} onChange={set('age')} /></label>
        <label className="chk"><input type="checkbox" required checked={form.consent} onChange={set('consent')} /><span>Pasien (atau walinya) sudah menyetujui pemeriksaan, pengambilan foto mulut, dan penyimpanan data.</span></label>
        <button className="go wide" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan pasien'}</button>
        {msg && <p role="alert" className="alert">{msg}</p>}
      </form>
    </>
  )
}
