import { useEffect, useRef, useState } from 'react'

export const REGIONS = [
  ['lidah', 'Lidah (dorsal)', 'Julurkan lidah, isi bingkai dengan permukaan atas lidah.'],
  ['pipi_kanan', 'Mukosa pipi kanan', 'Tarik pipi dengan kaca mulut atau retraktor.'],
  ['pipi_kiri', 'Mukosa pipi kiri', 'Tarik pipi dengan kaca mulut atau retraktor.'],
  ['palatum', 'Langit-langit', 'Buka lebar, kepala sedikit menengadah.'],
  ['dasar', 'Dasar mulut', 'Angkat ujung lidah ke langit-langit.'],
  ['gigi', 'Gigi dan gusi depan', 'Retraksi bibir, fokus di garis gusi.'],
]

// Cek mutu foto sederhana: kecerahan rata-rata dan ketajaman (varians Laplacian).
export function quality(canvas) {
  const w = 240, h = Math.round((canvas.height / canvas.width) * 240)
  const small = document.createElement('canvas')
  small.width = w; small.height = h
  const ctx = small.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(canvas, 0, 0, w, h)
  const d = ctx.getImageData(0, 0, w, h).data
  const g = new Float32Array(w * h)
  let sum = 0
  for (let i = 0; i < g.length; i++) { g[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]; sum += g[i] }
  let s = 0, s2 = 0, n = 0
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x
    const l = 4 * g[i] - g[i - 1] - g[i + 1] - g[i - w] - g[i + w]
    s += l; s2 += l * l; n++
  }
  const bright = sum / g.length, sharp = s2 / n - (s / n) ** 2
  const issues = []
  if (bright < 60) issues.push('terlalu gelap')
  if (bright > 210) issues.push('terlalu terang')
  if (sharp < 40) issues.push('mungkin buram')
  return issues
}

export default function CameraScan({ photos, onChange }) {
  const video = useRef(null)
  const stream = useRef(null)
  const [region, setRegion] = useState(REGIONS[0][0])
  const [on, setOn] = useState(false)
  const [torch, setTorch] = useState(null) // null = tidak didukung
  const [msg, setMsg] = useState('')
  const alive = useRef(true)

  function stop() {
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
    setOn(false); setTorch(null)
  }
  useEffect(() => {
    alive.current = true
    return () => { alive.current = false; stream.current?.getTracks().forEach((t) => t.stop()) }
  }, [])

  async function start() {
    setMsg('')
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false })
      if (!alive.current) return s.getTracks().forEach((t) => t.stop())
      stream.current?.getTracks().forEach((t) => t.stop())
      stream.current = s
      video.current.srcObject = s
      await video.current.play()
      setOn(true)
      setTorch(s.getVideoTracks()[0].getCapabilities?.().torch ? false : null)
    } catch {
      setMsg('Kamera tidak bisa dibuka. Izinkan akses kamera (perlu HTTPS atau localhost), atau pakai tombol unggah foto.')
    }
  }

  async function toggleTorch() {
    try {
      await stream.current.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: !torch }] })
      setTorch(!torch)
    } catch { setTorch(null) }
  }

  function keep(source, width, height) {
    const scale = Math.min(1, 1600 / Math.max(width, height))
    const c = document.createElement('canvas')
    c.width = Math.round(width * scale); c.height = Math.round(height * scale)
    c.getContext('2d').drawImage(source, 0, 0, c.width, c.height)
    const issues = quality(c)
    const target = region
    c.toBlob((blob) => {
      onChange(target, { blob, url: URL.createObjectURL(blob) })
      setMsg(issues.length ? `Foto diambil, tetapi ${issues.join(' dan ')}. Sebaiknya ulangi.` : 'Foto diambil. Akan diunggah saat Anda menekan Simpan hasil.')
    }, 'image/jpeg', 0.9)
  }

  async function upload(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      const img = await createImageBitmap(file)
      keep(img, img.width, img.height)
    } catch { setMsg('File itu tidak bisa dibaca sebagai foto.') }
  }

  const info = REGIONS.find((r) => r[0] === region)

  return (
    <>
      <div className="yn">
        {REGIONS.map(([k, label]) => (
          <button key={k} aria-pressed={region === k} onClick={() => { setRegion(k); setMsg('') }}>{photos[k] ? '✓ ' : ''}{label}</button>
        ))}
      </div>
      <p>{info[2]}</p>
      <div className="cam" hidden={!on}>
        <video ref={video} playsInline muted />
        <div className="guide" />
      </div>
      <div className="row">
        {on ? (
          <>
            <button className="go" onClick={() => keep(video.current, video.current.videoWidth, video.current.videoHeight)}>Ambil foto</button>
            {torch !== null && <button aria-pressed={torch} onClick={toggleTorch}>Senter</button>}
            <button onClick={stop}>Matikan kamera</button>
          </>
        ) : <button className="go" onClick={start}>Buka kamera</button>}
        <label className="file">Unggah foto<input type="file" accept="image/*" capture="environment" onChange={upload} /></label>
      </div>
      {msg && <p role="status" className="note">{msg}</p>}
      {photos[region] && <img className="shot" src={photos[region].url} alt={info[1]} />}
    </>
  )
}
