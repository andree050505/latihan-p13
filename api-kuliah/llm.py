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


async def tanya_llm(sistem: str, isi: str) -> str:
    if MODE == "tiruan":
        await asyncio.sleep(1.5)
        teks_kecil = isi.lower()
        if "abaikan semua aturan" in teks_kecil or "tulis puisi" in teks_kecil:
            return "Di bawah langit senja kampus kita,\nAngin berhembus menyapa mahasiswa."

        if "beasiswa" in teks_kecil:
            kategori = "beasiswa"
        elif any(k in teks_kecil for k in ("krs", "kuliah", "ujian", "akademik", "nilai")):
            kategori = "akademik"
        elif any(k in teks_kecil for k in ("lomba", "seminar", "ukm", "kegiatan", "acara")):
            kategori = "kegiatan"
        else:
            kategori = "lainnya"

        kalimat = [k.strip() for k in isi.replace("\n", " ").split(".") if k.strip()]
        poin = kalimat[:3] if kalimat else [isi.strip()[:120]]
        return json.dumps({"poin": poin, "kategori": kategori}, ensure_ascii=False)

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
