from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


class KategoriOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    nama: str


class ResepIn(BaseModel):
    judul: str = Field(min_length=3, max_length=120)
    kategori: str = Field(min_length=2, max_length=50)
    daerahAsal: str = Field(min_length=2, max_length=80)
    waktuMasak: int = Field(gt=0)
    tingkatKesulitan: Literal["mudah", "sedang", "sulit"]


class ResepOut(BaseModel):
    id: int
    judul: str
    kategori: str
    daerahAsal: str
    waktuMasak: int
    tingkatKesulitan: str


class SaranResepIn(BaseModel):
    judul: str = Field(min_length=3, max_length=120)


class SaranResepOut(BaseModel):
    kategori: Literal["Makanan Utama", "Kudapan", "Minuman", "Sambal"]
    daerahAsal: str = Field(min_length=2, max_length=80)
    waktuMasak: int = Field(gt=0)
    tingkatKesulitan: Literal["mudah", "sedang", "sulit"]
    catatan: str = Field(min_length=3, max_length=250)
