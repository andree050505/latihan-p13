import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import './Tambah.css'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const AWAL = {
  judul: '',
  kategori: 'Makanan Utama',
  daerahAsal: '',
  waktuMasak: '',
  tingkatKesulitan: 'mudah',
}

export default function Tambah() {
  const { tambah } = useKoleksi()
  const navigate = useNavigate()
  const [form, setForm] = useState(AWAL)
  const [galat, setGalat] = useState('')
  const [memuatAi, setMemuatAi] = useState(false)
  const [galatAi, setGalatAi] = useState('')
  const [labelAi, setLabelAi] = useState(false)
  const [catatanAi, setCatatanAi] = useState('')
  const kendaliAi = useRef(null)

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const mintaSaranAi = async () => {
    setGalatAi('')
    if (form.judul.trim().length < 3) {
      setGalatAi('Isi judul resep minimal 3 karakter dulu sebelum meminta saran AI.')
      return
    }
    kendaliAi.current = new AbortController()
    setMemuatAi(true)

    try {
      const r = await fetch(`${API}/resep/saran-ai`, {
        method: 'POST',
        signal: kendaliAi.current.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ judul: form.judul.trim() }),
      })
      if (!r.ok) {
        let pesan = `Server AI mengembalikan status ${r.status}.`
        try {
          const err = await r.json()
          if (typeof err.detail === 'string') pesan = err.detail
        } catch {
          // abaikan
        }
        throw new Error(pesan)
      }
      const saran = await r.json()
      setForm((prev) => ({
        ...prev,
        kategori: saran.kategori,
        daerahAsal: saran.daerahAsal,
        waktuMasak: String(saran.waktuMasak),
        tingkatKesulitan: saran.tingkatKesulitan,
      }))
      setCatatanAi(saran.catatan || '')
      setLabelAi(true)
    } catch (e) {
      if (e.name === 'AbortError') {
        setGalatAi('Permintaan saran AI dibatalkan.')
      } else {
        setGalatAi(e.message || 'Gagal menghubungi layanan AI. Coba lagi.')
      }
    } finally {
      setMemuatAi(false)
    }
  }

  const batalAi = () => {
    kendaliAi.current?.abort()
  }

  const simpan = async (e) => {
    e.preventDefault()
    setGalat('')
    if (form.judul.trim().length < 3) {
      setGalat('Judul wajib diisi, minimal 3 karakter.')
      return
    }
    try {
      await tambah({ ...form, judul: form.judul.trim() })
      navigate('/koleksi')
    } catch (err) {
      setGalat(err.message || 'Gagal menyimpan data ke server.')
    }
  }

  return (
    <form className="formulir" onSubmit={simpan} noValidate>
      <h1>Tambah Resep</h1>

      <label htmlFor="judul">Judul</label>
      <input id="judul" name="judul" value={form.judul} onChange={ubah} />
      {galat && <p role="alert">{galat}</p>}

      <div style={{ display: 'flex', gap: '8px', margin: '8px 0 12px' }}>
        <button type="button" onClick={mintaSaranAi} disabled={memuatAi}>
          {memuatAi ? 'Meminta saran AI...' : 'Minta Saran AI'}
        </button>
        {memuatAi && (
          <button type="button" onClick={batalAi}>
            Batal
          </button>
        )}
      </div>

      {galatAi && <p role="alert">{galatAi}</p>}

      {labelAi && (
        <div style={{ background: '#fffbeb', border: '1px solid #fde68a', padding: '10px', borderRadius: '6px', marginBottom: '12px' }}>
          <p style={{ margin: '0 0 8px', fontSize: '14px', color: '#92400e' }}>
            <strong>Dibuat AI, periksa dulu:</strong> Nilai di bawah adalah saran AI dan masih bisa Anda ubah sebelum disimpan.
          </p>
          <label htmlFor="catatanAi">Catatan Saran AI (bisa diedit)</label>
          <textarea
            id="catatanAi"
            rows={2}
            style={{ width: '100%', padding: '6px', boxSizing: 'border-box' }}
            value={catatanAi}
            onChange={(e) => setCatatanAi(e.target.value)}
          />
        </div>
      )}

      <label htmlFor="kategori">Kategori</label>
      <select id="kategori" name="kategori" value={form.kategori} onChange={ubah}>
        <option value="Makanan Utama">Makanan Utama</option>
        <option value="Kudapan">Kudapan</option>
        <option value="Minuman">Minuman</option>
        <option value="Sambal">Sambal</option>
      </select>

      <label htmlFor="daerahAsal">Daerah Asal</label>
      <input id="daerahAsal" name="daerahAsal" value={form.daerahAsal} onChange={ubah} />

      <label htmlFor="waktuMasak">Waktu Masak (menit)</label>
      <input
        id="waktuMasak"
        name="waktuMasak"
        type="number"
        min="1"
        value={form.waktuMasak}
        onChange={ubah}
      />

      <label htmlFor="tingkatKesulitan">Tingkat Kesulitan</label>
      <select id="tingkatKesulitan" name="tingkatKesulitan" value={form.tingkatKesulitan} onChange={ubah}>
        <option value="mudah">mudah</option>
        <option value="sedang">sedang</option>
        <option value="sulit">sulit</option>
      </select>

      <button type="submit">Simpan</button>
    </form>
  )
}
