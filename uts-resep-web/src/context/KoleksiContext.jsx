import { createContext, useContext, useEffect, useState } from 'react'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

export const KoleksiContext = createContext(null)

export function KoleksiProvider({ children }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function muatData() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`${API}/resep`)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        setItems(data)
      } catch (err) {
        setError(err.message || 'Koleksi gagal dimuat')
      } finally {
        setLoading(false)
      }
    }

    muatData()
  }, [])

  const tambah = async (dataForm) => {
    const res = await fetch(`${API}/resep`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...dataForm,
        waktuMasak: Number(dataForm.waktuMasak),
      }),
    })
    if (!res.ok) {
      let pesan = `Gagal menyimpan (HTTP ${res.status})`
      try {
        const errBody = await res.json()
        if (Array.isArray(errBody.detail) && errBody.detail[0]?.msg) {
          pesan = errBody.detail[0].msg
        } else if (typeof errBody.detail === 'string') {
          pesan = errBody.detail
        }
      } catch {
        // abaikan jika bukan JSON
      }
      throw new Error(pesan)
    }
    const disimpan = await res.json()
    setItems((prev) => [...prev, disimpan])
    return disimpan
  }

  const ubah = async (id, dataForm) => {
    const res = await fetch(`${API}/resep/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...dataForm,
        waktuMasak: Number(dataForm.waktuMasak),
      }),
    })
    if (!res.ok) throw new Error(`Gagal memperbarui (HTTP ${res.status})`)
    const diperbarui = await res.json()
    setItems((prev) => prev.map((i) => (i.id === id ? diperbarui : i)))
    return diperbarui
  }

  const hapus = async (id) => {
    const res = await fetch(`${API}/resep/${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error(`Gagal menghapus (HTTP ${res.status})`)
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  return (
    <KoleksiContext.Provider value={{ items, loading, error, tambah, ubah, hapus }}>
      {children}
    </KoleksiContext.Provider>
  )
}

export function useKoleksiContext() {
  const ctx = useContext(KoleksiContext)
  if (!ctx) throw new Error('useKoleksiContext harus digunakan di dalam KoleksiProvider')
  return ctx
}
