# Dashboard Produksi Energi Terbarukan ASEAN 2000–2024

Dashboard web tentang listrik yang dihasilkan dari energi terbarukan di 11 negara ASEAN: tenaga air, panas bumi, bioenergi, tenaga surya, dan tenaga angin. Dibuat dengan HTML, CSS, JavaScript, dan Chart.js.

- **Aplikasi:** https://dashboard-energi-terbarukan-asean.vercel.app
- **Repository:** https://github.com/luthfiadiharianto2/dashboard-energi-terbarukan-asean
- **Pembuat:** Luthfi Adi Harianto (2311102172)

![Tampilan dashboard di desktop](screenshots/desktop.png)

## Tujuan

Dashboard ini membantu menjawab tiga pertanyaan:

1. Bagaimana perkembangan produksi energi terbarukan di ASEAN sejak 2000?
2. Sumber energi terbarukan apa yang paling banyak dipakai?
3. Negara mana yang menghasilkan energi terbarukan paling banyak?

## Dataset

| | |
|---|---|
| Nama | Energy Data |
| Penerbit | Our World in Data, mengolah data Ember dan Energy Institute |
| Tautan | https://github.com/owid/energy-data |
| Lisensi | CC BY 4.0 |
| Data yang dipakai | 272 baris data negara (11 negara, 2000–2024), ditambah 25 baris total ASEAN |

Setiap baris memuat satu wilayah pada satu tahun.

| Kolom | Isi | Satuan |
|---|---|---|
| `air`, `panas_bumi`, `bioenergi`, `surya`, `angin` | Produksi listrik dari setiap sumber | TWh |
| `terbarukan` | Jumlah kelima sumber di atas | TWh |
| `total_listrik` | Produksi listrik dari semua sumber, termasuk fosil | TWh |
| `penduduk` | Jumlah penduduk | orang |
| `persen_terbarukan` | `terbarukan` dibagi `total_listrik` | % |
| `kwh_per_orang` | `terbarukan` dibagi `penduduk` | kWh |

Catatan pengolahan data:

- Angkanya hanya mencakup energi terbarukan yang menjadi listrik, belum termasuk yang dipakai untuk panas dan transportasi.
- Data berhenti di 2024 karena data 2025 belum tersedia untuk semua negara ASEAN.
- Data Timor-Leste baru ada mulai 2003.
- Sumber energi yang kosong di dataset asli dihitung 0.
- Panas bumi diambil dari kolom "other renewables", yang di ASEAN hanya terisi untuk Indonesia dan Filipina.
- Total ASEAN adalah jumlah 11 negara. Untuk 2024 hasilnya 349,94 TWh, sama dengan angka ASEAN di dataset asli.

## Penjelasan visualisasi

### 1. Line chart: tren produksi energi terbarukan

Menampilkan perubahan produksi setiap sumber energi terbarukan dari 2000 sampai 2024. Garis tegak menandai tahun yang sedang dipilih.

Produksi energi terbarukan ASEAN naik dari 73,2 TWh (2000) menjadi 349,9 TWh (2024). Tenaga surya tumbuh cepat setelah 2018, dari 6,8 TWh menjadi 41,4 TWh pada 2024.

### 2. Pie chart: komposisi energi terbarukan

Menunjukkan porsi setiap sumber pada wilayah dan tahun yang dipilih.

Pada 2024, 63,3% energi terbarukan ASEAN berasal dari tenaga air. Tenaga surya dan angin bersama-sama menyumbang 17,0%.

### 3. Bar chart: perbandingan antarnegara

Mengurutkan negara dari nilai tertinggi. Ada tiga ukuran yang bisa dipilih: jumlah produksi, porsi dari total listrik, dan produksi per orang.

Pada 2024, Vietnam menghasilkan paling banyak (128,4 TWh), diikuti Indonesia (67,2 TWh). Kalau dilihat dari porsinya, Laos tertinggi dengan 76,7%, sedangkan Indonesia 18,1%.

## Fitur

- Filter wilayah dan tahun yang mengubah semua chart sekaligus
- Tooltip berisi angka rinci saat chart disentuh atau disorot
- Tabel angka lengkap di bagian bawah halaman
- Tata letak menyesuaikan layar desktop dan smartphone

<img src="screenshots/smartphone.png" alt="Tampilan dashboard di smartphone" width="280">

## Struktur proyek

```
index.html                          halaman dashboard
css/style.css                       tampilan dan aturan responsif
js/app.js                           pembuatan chart dan filter
js/data.js                          data untuk dashboard (dibuat oleh olah_data.py)
data/energi-terbarukan-asean.csv    data yang sama dalam format CSV
scripts/olah_data.py                pengolahan dataset asli
vendor/, fonts/                     Chart.js 4.6.4 dan font Plus Jakarta Sans
screenshots/                        tangkapan layar
```

## Menjalankan di komputer sendiri

Unduh repository ini, lalu buka `index.html` di browser. Tidak perlu instalasi.
