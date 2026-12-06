from sqlalchemy import CheckConstraint, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class Kategori(Base):
    __tablename__ = "kategori"

    id: Mapped[int] = mapped_column(primary_key=True)
    nama: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)

    resep_list: Mapped[list["Resep"]] = relationship(back_populates="kategori_rel")


class Resep(Base):
    __tablename__ = "resep"
    __table_args__ = (
        CheckConstraint("waktu_masak > 0", name="ck_resep_waktu_masak_positif"),
        CheckConstraint(
            "tingkat_kesulitan IN ('mudah', 'sedang', 'sulit')",
            name="ck_resep_kesulitan_valid",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    judul: Mapped[str] = mapped_column(String(120), nullable=False)
    daerah_asal: Mapped[str] = mapped_column(String(80), nullable=False)
    waktu_masak: Mapped[int] = mapped_column(Integer, nullable=False)
    tingkat_kesulitan: Mapped[str] = mapped_column(String(20), nullable=False)
    kategori_id: Mapped[int] = mapped_column(ForeignKey("kategori.id"), nullable=False)

    kategori_rel: Mapped[Kategori] = relationship(back_populates="resep_list")
