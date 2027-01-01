import { useEffect, useState } from 'react'
import { supabase, BUCKET } from '../lib/supabase.js'
import { Hero, Spot, Avatar, Icon } from './Art.jsx'

export default function Patients({ name, onAdd, onScreen, onHistory, onLogout }) {
  const [list, setList] = useState(null)
  const [query, setQuery] = useState('')
  const [msg, setMsg] = useState('')
  const [armed, setArmed] = useState(null)

  async function load() {
    const { data, error } = await supabase.from('patients').select('*').order('created_at', { ascending: false })
    if (error) setMsg('Gagal memuat: ' + error.message)
    else setList(data)
  }
  useEffect(() => { load() }, [])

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

  const shown = list?.filter((p) => p.code.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <>
      <header className="hero">
        <Hero />
        <button className="round top-right" aria-label="Keluar" onClick={onLogout}><Icon name="out" /></button>
        <div className="hero-text"><h1>Halo, {name}</h1><p>Siap memeriksa hari ini?</p></div>
      </header>
      <label className="search"><Icon name="search" /><input type="search" aria-label="Cari kode pasien" placeholder="Cari kode pasien" value={query} onChange={(e) => setQuery(e.target.value)} /></label>

      <div className="banner">
        <div>
          <h2>Skrining mulut kering</h2>
          <p>Gejala, saliva, foto, dan skor dalam satu alur.</p>
          <button className="go" onClick={onAdd}>Pasien baru</button>
        </div>
        <Spot kind="periksa" />
      </div>

      <h2 className="title">Pasien Anda {list && <span className="pill">{list.length}</span>}</h2>
      {msg && <p role="status" className="alert">{msg}</p>}
      {list === null && !msg && <p className="mute">Memuat…</p>}
      {list?.length === 0 && <div className="empty"><Spot kind="gejala" /><p>Belum ada pasien. Ketuk <b>Pasien baru</b> untuk mulai.</p></div>}
      {list?.length > 0 && shown.length === 0 && <p className="mute">Tidak ada kode yang cocok.</p>}
      {shown?.map((p) => (
        <article className="card patient" key={p.id}>
          <Avatar sex={p.sex} />
          <div className="who"><b>{p.code}</b><span>{p.age} tahun · {p.sex === 'P' ? 'Perempuan' : 'Laki-laki'}</span></div>
          <div className="yn">
            <button className="go" onClick={() => onScreen(p)}>Skrining</button>
            <button onClick={() => onHistory(p)}>Riwayat</button>
            <button className="quiet" onClick={() => remove(p)}>{armed === p.id ? 'Tekan lagi: hapus semua' : 'Hapus'}</button>
          </div>
        </article>
      ))}
    </>
  )
}
