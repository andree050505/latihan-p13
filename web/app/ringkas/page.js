"use client";

import { useState } from "react";

const API = "http://localhost:8000";

export default function HalamanRingkas() {
  const [teks, setTeks] = useState("");
  const [hasil, setHasil] = useState(null);

  // TODO 3: Tambahkan memuat, tombol Batal (AbortController), label AI, hasil yang bisa diedit, dan pesan galat
  return (
    <main style={{ maxWidth: 720, margin: "32px auto", padding: "0 16px" }}>
      <h1>Ringkas Pengumuman Kampus</h1>
      <textarea
        rows={5}
        style={{ width: "100%", padding: 10 }}
        value={teks}
        onChange={(e) => setTeks(e.target.value)}
        placeholder="Tempel pengumuman kampus di sini..."
      />
    </main>
  );
}
