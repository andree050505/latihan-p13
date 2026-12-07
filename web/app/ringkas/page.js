"use client";

import { useRef, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function HalamanRingkas() {
  const [teks, setTeks] = useState("");
  const [poinEdit, setPoinEdit] = useState("");
  const [kategoriEdit, setKategoriEdit] = useState("lainnya");
  const [adaHasil, setAdaHasil] = useState(false);
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState("");
  const kendali = useRef(null);

  async function ringkas() {
    setGalat("");
    kendali.current = new AbortController();
    setMemuat(true);

    try {
      const r = await fetch(`${API}/ringkas`, {
        method: "POST",
        signal: kendali.current.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
      });

      if (!r.ok) {
        let pesan = `Server mengembalikan status ${r.status}.`;
        try {
          const err = await r.json();
          if (typeof err.detail === "string") {
            pesan = err.detail;
          } else if (Array.isArray(err.detail) && err.detail[0]?.msg) {
            pesan = err.detail[0].msg;
          }
        } catch {
          // abaikan jika bukan JSON
        }
        throw new Error(pesan);
      }

      const data = await r.json();
      setPoinEdit(data.poin.join("\n"));
      setKategoriEdit(data.kategori);
      setAdaHasil(true);
    } catch (e) {
      if (e.name === "AbortError") {
        setGalat("Permintaan dibatalkan oleh pengguna.");
      } else {
        setGalat(e.message || "Gagal menghubungi server. Coba lagi.");
      }
    } finally {
      setMemuat(false);
    }
  }

  function batal() {
    kendali.current?.abort();
  }

  return (
    <main style={{ maxWidth: 720, margin: "32px auto", padding: "0 16px" }}>
      <section style={{ background: "#fff", padding: 24, borderRadius: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
        <h1 style={{ marginTop: 0 }}>Ringkas Pengumuman Kampus</h1>

        <label htmlFor="teks-pengumuman" style={{ display: "block", fontWeight: 600, marginBottom: 6 }}>
          Teks Pengumuman (50 sampai 4100 karakter)
        </label>
        <textarea
          id="teks-pengumuman"
          rows={5}
          style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid #cbd5e1", boxSizing: "border-box" }}
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          placeholder="Tempel pengumuman kampus di sini..."
        />

        <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
          <button
            type="button"
            onClick={ringkas}
            disabled={memuat}
            style={{ padding: "10px 18px", background: "#1d4ed8", color: "#fff", border: "none", borderRadius: 6, cursor: memuat ? "not-allowed" : "pointer", fontWeight: 600 }}
          >
            {memuat ? "Sedang meringkas dengan AI (perkiraan ~2 detik)..." : "Ringkas dengan AI"}
          </button>

          {memuat && (
            <button
              type="button"
              onClick={batal}
              style={{ padding: "10px 18px", background: "#dc2626", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}
            >
              Batalkan
            </button>
          )}
        </div>

        {galat && (
          <p role="alert" style={{ marginTop: 12, padding: 10, background: "#fef2f2", color: "#b91c1c", borderRadius: 6 }}>
            {galat}
          </p>
        )}

        {adaHasil && (
          <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid #e2e8f0" }}>
            <p style={{ background: "#fffbeb", border: "1px solid #fde68a", color: "#92400e", padding: "8px 12px", borderRadius: 6, fontSize: 14 }}>
              <strong>Label AI:</strong> Dibuat oleh AI, periksa dulu kebenarannya sebelum digunakan atau disebarkan.
            </p>

            <div style={{ marginBottom: 12 }}>
              <label htmlFor="kategori-hasil" style={{ display: "block", fontWeight: 600, marginBottom: 4 }}>
                Kategori (bisa diedit)
              </label>
              <select
                id="kategori-hasil"
                value={kategoriEdit}
                onChange={(e) => setKategoriEdit(e.target.value)}
                style={{ padding: 8, borderRadius: 6, border: "1px solid #cbd5e1" }}
              >
                <option value="akademik">akademik</option>
                <option value="kegiatan">kegiatan</option>
                <option value="beasiswa">beasiswa</option>
                <option value="lainnya">lainnya</option>
              </select>
            </div>

            <div>
              <label htmlFor="poin-hasil" style={{ display: "block", fontWeight: 600, marginBottom: 4 }}>
                Hasil Ringkasan (bisa diedit)
              </label>
              <textarea
                id="poin-hasil"
                rows={4}
                style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid #cbd5e1", boxSizing: "border-box" }}
                value={poinEdit}
                onChange={(e) => setPoinEdit(e.target.value)}
              />
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
