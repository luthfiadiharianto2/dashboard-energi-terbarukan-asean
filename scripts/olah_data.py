"""Mengolah dataset energi Our World in Data menjadi data dashboard.

Cara pakai:
    1. Unduh owid-energy-data.csv dari https://github.com/owid/energy-data
    2. python scripts/olah_data.py owid-energy-data.csv

Hasil:
    data/energi-terbarukan-asean.csv  data bersih (bisa dibuka di Excel)
    js/data.js                        data yang sama untuk dibaca dashboard
"""
import json
import sys
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
TAHUN_AWAL, TAHUN_AKHIR = 2000, 2024  # 2024 = tahun terakhir yang lengkap untuk semua negara

NEGARA = {
    "Indonesia": "Indonesia", "Malaysia": "Malaysia", "Thailand": "Thailand",
    "Vietnam": "Vietnam", "Philippines": "Filipina", "Singapore": "Singapura",
    "Myanmar": "Myanmar", "Cambodia": "Kamboja", "Laos": "Laos",
    "Brunei": "Brunei", "East Timor": "Timor-Leste",
}

# Kolom asli -> nama di dashboard. "Other renewables" di ASEAN berarti panas bumi.
SUMBER = {
    "hydro_electricity": "air",
    "other_renewable_exc_biofuel_electricity": "panas_bumi",
    "biofuel_electricity": "bioenergi",
    "solar_electricity": "surya",
    "wind_electricity": "angin",
}

df = pd.read_csv(sys.argv[1])
df = df[df["country"].isin(NEGARA) & df["year"].between(TAHUN_AWAL, TAHUN_AKHIR)].copy()

# Sel kosong berarti sumber itu tidak dilaporkan di negara tersebut, dihitung 0.
df[list(SUMBER)] = df[list(SUMBER)].fillna(0)

data = df.rename(columns=SUMBER).assign(negara=df["country"].map(NEGARA), tahun=df["year"])
data["terbarukan"] = data[list(SUMBER.values())].sum(axis=1)
data["total_listrik"] = data["electricity_generation"]
data["penduduk"] = data["population"]

# Pemeriksaan: jumlah sumber harus sama dengan total terbarukan di dataset asli.
selisih = (data["terbarukan"] - df["renewables_electricity"]).abs()
assert selisih.max() < 0.06, f"Jumlah sumber tidak cocok dengan total (selisih {selisih.max():.2f} TWh)"

kolom_jumlah = [*SUMBER.values(), "terbarukan", "total_listrik", "penduduk"]
asean = data.groupby("tahun", as_index=False)[kolom_jumlah].sum().assign(negara="ASEAN")
hasil = pd.concat([asean, data.sort_values(["negara", "tahun"])], ignore_index=True)

hasil["persen_terbarukan"] = hasil["terbarukan"] / hasil["total_listrik"] * 100
hasil["kwh_per_orang"] = hasil["terbarukan"] * 1e9 / hasil["penduduk"]  # 1 TWh = 1 miliar kWh
hasil = hasil[["negara", "tahun", *kolom_jumlah, "persen_terbarukan", "kwh_per_orang"]].round(2)
hasil["penduduk"] = hasil["penduduk"].astype(int)
assert hasil.notna().all().all(), "Masih ada nilai kosong"

hasil.to_csv(ROOT / "data" / "energi-terbarukan-asean.csv", index=False)
baris = ",\n".join("  " + json.dumps(b, ensure_ascii=False) for b in hasil.to_dict("records"))
(ROOT / "js" / "data.js").write_text(
    "// Dibuat otomatis oleh scripts/olah_data.py. Satuan produksi: TWh.\n"
    f"const DATA_ENERGI = [\n{baris}\n];\n", encoding="utf-8")

print(f"{len(hasil)} baris, {hasil['negara'].nunique() - 1} negara + ASEAN, selisih terbesar {selisih.max():.3f} TWh")
