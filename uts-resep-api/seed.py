from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Kategori, Resep

KATEGORI_AWAL = ["Makanan Utama", "Kudapan", "Minuman", "Sambal"]

RESEP_AWAL = [
    ("Rendang Daging Sapi", "Makanan Utama", "Sumatera Barat", 180, "sulit"),
    ("Soto Ayam Lamongan", "Makanan Utama", "Jawa Timur", 90, "sedang"),
    ("Gado-gado Betawi", "Makanan Utama", "DKI Jakarta", 45, "mudah"),
    ("Klepon Pandan", "Kudapan", "Jawa Tengah", 40, "sedang"),
    ("Es Cendol Dawet", "Minuman", "Jawa Tengah", 30, "mudah"),
    ("Sambal Matah Bali", "Sambal", "Bali", 15, "mudah"),
    ("Papeda Maluku", "Makanan Utama", "Maluku", 60, "sedang"),
]

with Session(engine) as db:
    kat_map = {}
    for nama in KATEGORI_AWAL:
        k = db.scalar(select(Kategori).where(Kategori.nama == nama))
        if k is None:
            k = Kategori(nama=nama)
            db.add(k)
            db.flush()
        kat_map[nama] = k

    if db.scalar(select(Resep)) is None:
        for judul, kat, daerah, waktu, sulit in RESEP_AWAL:
            db.add(
                Resep(
                    judul=judul,
                    daerah_asal=daerah,
                    waktu_masak=waktu,
                    tingkat_kesulitan=sulit,
                    kategori_id=kat_map[kat].id,
                )
            )
    db.commit()
    print("Seed kategori & resep awal selesai.")
