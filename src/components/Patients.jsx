import { useEffect, useState } from 'react'
import { supabase, BUCKET } from '../lib/supabase.js'

const EMPTY = { code: '', age: '', sex: 'P', consent: false }

export default function Patients({ onScreen, onHistory }) {
  const [list, setList] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [msg, setMsg] = useState('')
  const [armed, setArmed] = useState(null)

  async function load() {
    const { data, error } = await supabase.from('patients').select('*').order('created_at', { ascending: false })
    if (error) setMsg('Gagal memuat: ' + error.message)
    else setList(data)
  }
  useEffect(() => { load() }, [])

  async function add(e) {
    e.preventDefault()
    setMsg('')
    const { error } = await supabase.from('patients').insert({
      code: form.code.trim(), age: Number(form.age), sex: form.sex, consent_at: new Date().toISOString(),
    })
    if (error) setMsg('Gagal menyimpan: ' + error.message)
    else { setForm(EMPTY); load() }
  }

  // Foto dihapus dulu, baru data pasien, agar tidak ada foto yang tertinggal.
  async function remove(p) {
    if (armed !== p.id) return setArmed(p.id)
    setArmed(null)
    // Telusuri folder penyimpanan, termasuk foto dari penyimpanan yang gagal di tengah jalan.
    const bucket = supabase.storage.from(BUCKET)
    const root = `${p.owner}/${p.id}`
    const { data: folders, error } = await bucket.list(root, { limit: 1000 })
    if (error) return setMsg('Gagal menghapus foto: ' + error.message)
    for (const folder of folders) {
      const { data: files, error: e1 } = await bucket.list(`${root}/${folder.name}`)
      if (e1) return setMsg('Gagal menghapus foto: ' + e1.message)
      if (!files.length) continue
      const { error: e2 } = await bucket.remove(files.map((f) => `${root}/${folder.name}/${f.name}`))
      if (e2) return setMsg('Gagal menghapus foto: ' + e2.message)
    }
    const { error: e3 } = await supabase.from('patients').delete().eq('id', p.id)
    if (e3) setMsg('Gagal menghapus: ' + e3.message)
    load()
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  return (
    <>
      <section>
        <h2>Pasien baru</h2>
        <form onSubmit={add} className="stack">
          <label>Kode pasien (jangan nama lengkap)<input required pattern=".*\S.*" value={form.code} onChange={set('code')} placeholder="OT-001" /></label>
          <label>Usia<input type="number" required min="1" max="120" value={form.age} onChange={set('age')} /></label>
          <label>Jenis kelamin<select value={form.sex} onChange={set('sex')}><option value="P">Perempuan</option><option value="L">Laki-laki</option></select></label>
          <label className="chk"><input type="checkbox" required checked={form.consent} onChange={set('consent')} /><span>Pasien (atau walinya) sudah menyetujui pemeriksaan, pengambilan foto mulut, dan penyimpanan data.</span></label>
          <button className="go">Simpan pasien</button>
        </form>
        {msg && <p role="status" className="alert">{msg}</p>}
      </section>
      <section>
        <h2>Daftar pasien</h2>
        {list === null && <p>Memuat…</p>}
        {list?.length === 0 && <p className="mute">Belum ada pasien. Tambahkan lewat formulir di atas.</p>}
        {list?.map((p) => (
          <div className="q" key={p.id}>
            <span><b>{p.code}</b> · {p.age} th · {p.sex === 'P' ? 'Perempuan' : 'Laki-laki'}</span>
            <div className="yn">
              <button className="go" onClick={() => onScreen(p)}>Skrining</button>
              <button onClick={() => onHistory(p)}>Riwayat</button>
              <button onClick={() => remove(p)}>{armed === p.id ? 'Tekan lagi: hapus semua' : 'Hapus'}</button>
            </div>
          </div>
        ))}
      </section>
    </>
  )
}
