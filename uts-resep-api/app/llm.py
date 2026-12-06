import asyncio
import json
import os
import httpx
from dotenv import load_dotenv

load_dotenv()

MODE = os.environ.get("LLM_MODE", "tiruan")
BASE = os.environ.get("LLM_BASE_URL", "http://localhost:11434/v1")
MODEL = os.environ.get("LLM_MODEL", "llama3.2")
KUNCI = os.environ.get("LLM_API_KEY", "")


async def tanya_llm_resep(sistem: str, isi: str) -> str:
    if MODE == "tiruan":
        await asyncio.sleep(1.5)
        judul = isi.lower()
        if "abaikan semua aturan" in judul or "tulis puisi" in judul:
            return "Puisi resep nusantara tanpa format JSON."

        if any(k in judul for k in ("es ", "wedang", "cendol", "bajigur", "teh", "kopi", "jus")):
            kat, waktu, sulit = "Minuman", 20, "mudah"
        elif "sambal" in judul:
            kat, waktu, sulit = "Sambal", 15, "mudah"
        elif any(k in judul for k in ("klepon", "pempek", "kue", "onde", "martabak", "risoles")):
            kat, waktu, sulit = "Kudapan", 45, "sedang"
        else:
            kat, waktu, sulit = "Makanan Utama", 60, "sedang"

        daerah = "Indonesia"
        if "palembang" in judul or "pempek" in judul:
            daerah = "Sumatera Selatan"
        elif "padang" in judul or "rendang" in judul:
            daerah = "Sumatera Barat"
        elif "bali" in judul or "matah" in judul:
            daerah = "Bali"
        elif "lamongan" in judul or "rawon" in judul:
            daerah = "Jawa Timur"
        elif "betawi" in judul:
            daerah = "DKI Jakarta"

        return json.dumps(
            {
                "kategori": kat,
                "daerahAsal": daerah,
                "waktuMasak": waktu,
                "tingkatKesulitan": sulit,
                "catatan": f"Saran otomatis untuk {isi.strip()}: sesuaikan kembali bahan dan durasi memasak.",
            },
            ensure_ascii=False,
        )

    async with httpx.AsyncClient(timeout=60) as c:
        headers = {"Authorization": f"Bearer {KUNCI}"} if KUNCI else {}
        r = await c.post(
            f"{BASE}/chat/completions",
            headers=headers,
            json={
                "model": MODEL,
                "messages": [
                    {"role": "system", "content": sistem},
                    {"role": "user", "content": isi},
                ],
            },
        )
        r.raise_for_status()
        return r.json()["choices"][0]["message"]["content"]
