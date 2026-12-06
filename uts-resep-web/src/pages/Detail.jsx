import { Link, useNavigate, useParams } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import BadgeKesulitan from '../components/BadgeKesulitan.jsx'

export default function Detail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { items = [], loading, hapus } = useKoleksi()
  const daftarItems = Array.isArray(items) ? items : []
  const item = daftarItems.find((i) => String(i.id) === id)

  if (loading) return <p>Memuat data...</p>
  if (!item) {
    return (
      <section>
        <h1>Item tidak ditemukan</h1>
        <Link to="/koleksi">Kembali ke koleksi</Link>
      </section>
    )
  }

  const konfirmasiHapus = async () => {
    if (window.confirm(`Hapus "${item.judul}"?`)) {
      await hapus(item.id)
      navigate('/koleksi')
    }
  }

  return (
    <section>
      <h1>{item.judul}</h1>
      <dl>
        <dt>Kategori</dt>
        <dd>{item.kategori}</dd>
        <dt>Daerah Asal</dt>
        <dd>{item.daerahAsal}</dd>
        <dt>Waktu Masak</dt>
        <dd>{item.waktuMasak} menit</dd>
        <dt>Tingkat Kesulitan</dt>
        <dd>
          <BadgeKesulitan tingkat={item.tingkatKesulitan} />
        </dd>
      </dl>
      <div className="aksi">
        <button type="button" onClick={konfirmasiHapus} className="tombol-hapus">
          Hapus
        </button>
        <Link to="/koleksi">Kembali</Link>
      </div>
    </section>
  )
}
