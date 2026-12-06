from collections import defaultdict
from time import monotonic

from fastapi import HTTPException, Request

RIWAYAT: dict[str, list[float]] = defaultdict(list)


def batas_permintaan(request: Request):
    ip = request.client.host if request.client else "unknown"
    kini = monotonic()
    RIWAYAT[ip] = [t for t in RIWAYAT[ip] if kini - t < 60]
    if len(RIWAYAT[ip]) >= 5:
        raise HTTPException(429, "Terlalu banyak permintaan AI, coba lagi 1 menit lagi")
    RIWAYAT[ip].append(kini)
