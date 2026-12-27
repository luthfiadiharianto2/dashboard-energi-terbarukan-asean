// ---------- Pengaturan ----------

// Warna mengikuti sumber energi, jadi sama di line chart, pie chart, dan legenda.
const SUMBER = [
  { kunci: "air",        nama: "Tenaga air",   warna: "#257de0" },
  { kunci: "panas_bumi", nama: "Panas bumi",   warna: "#ec4647" },
  { kunci: "bioenergi",  nama: "Bioenergi",    warna: "#008a17" },
  { kunci: "surya",      nama: "Tenaga surya", warna: "#f2a600" },
  { kunci: "angin",      nama: "Tenaga angin", warna: "#00b894" },
];

// Pilihan ukuran pada bar chart
const UKURAN = {
  terbarukan:        { nama: "Produksi energi terbarukan",           sumbu: "Produksi energi terbarukan (TWh)",            satuan: " TWh", desimal: 1 },
  persen_terbarukan: { nama: "Porsi terbarukan dari total listrik",  sumbu: "Porsi terbarukan dari total listrik (%)",     satuan: "%",    desimal: 1 },
  kwh_per_orang:     { nama: "Produksi terbarukan per orang",        sumbu: "Produksi energi terbarukan per orang (kWh)",  satuan: " kWh", desimal: 0 },
};

const ASEAN = "ASEAN";
const TAHUN_AWAL = 2000;
const TAHUN_AKHIR = 2024;
const DAFTAR_TAHUN = Array.from({ length: TAHUN_AKHIR - TAHUN_AWAL + 1 }, (_, i) => TAHUN_AWAL + i);
const TINTA = "#172a2f";
const TINTA_2 = "#55676c";
const GARIS = "#e3e9eb";

// Pilihan pengguna saat ini
const pilihan = { negara: ASEAN, tahun: TAHUN_AKHIR, ukuran: "terbarukan" };

// ---------- Fungsi bantu ----------

const el = (id) => document.getElementById(id);

const angka = (nilai, desimal = 1) =>
  nilai.toLocaleString("id-ID", { minimumFractionDigits: desimal, maximumFractionDigits: desimal });

const ambil = (negara, tahun) =>
  DATA_ENERGI.find((d) => d.negara === negara && d.tahun === tahun);

// Porsi satu sumber terhadap seluruh energi terbarukan
const porsi = (data, kunci) => (data.terbarukan ? (data[kunci] / data.terbarukan) * 100 : 0);

const sumberTerbesar = (data) =>
  SUMBER.reduce((a, b) => (data[b.kunci] > data[a.kunci] ? b : a));

// Nilai kecil ditulis dua desimal supaya tidak terbaca 0,0
const twh = (nilai) => angka(nilai, nilai !== 0 && Math.abs(nilai) < 1 ? 2 : 1);

// ---------- Plugin kecil untuk Chart.js ----------

// Jarak antara legenda dan area line chart
const jarakLegenda = {
  id: "jarakLegenda",
  beforeInit(chart) {
    const pasang = chart.legend.fit;
    chart.legend.fit = function () {
      pasang.call(this);
      this.height += 12;
    };
  },
};

// Garis tegak penanda tahun yang sedang dipilih pada line chart
const penandaTahun = {
  id: "penandaTahun",
  beforeDatasetsDraw(chart) {
    const { ctx, chartArea, scales } = chart;
    const x = scales.x.getPixelForValue(DAFTAR_TAHUN.indexOf(pilihan.tahun));
    ctx.save();
    ctx.strokeStyle = TINTA_2;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, chartArea.top);
    ctx.lineTo(x, chartArea.bottom);
    ctx.stroke();
    ctx.restore();
  },
};

// Label persen di dalam irisan pie yang cukup lebar (minimal 7%)
const labelPie = {
  id: "labelPie",
  afterDatasetsDraw(chart) {
    const { ctx } = chart;
    const { data: nilai, backgroundColor: warna } = chart.data.datasets[0];
    const jumlah = nilai.reduce((a, b) => a + b, 0);
    ctx.save();
    ctx.font = "700 14px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    chart.getDatasetMeta(0).data.forEach((irisan, i) => {
      const persen = (nilai[i] / jumlah) * 100;
      if (persen < 7) return;
      const { x, y, startAngle, endAngle, outerRadius } = irisan;
      const sudut = (startAngle + endAngle) / 2;
      const jarak = persen > 99 ? 0 : outerRadius * 0.7;
      ctx.fillStyle = ["#f2a600", "#00b894"].includes(warna[i]) ? TINTA : "#fff";
      ctx.fillText(`${angka(persen)}%`, x + Math.cos(sudut) * jarak, y + Math.sin(sudut) * jarak);
    });
    ctx.restore();
  },
};

// Angka di ujung setiap batang
const labelBar = {
  id: "labelBar",
  afterDatasetsDraw(chart) {
    const { ctx } = chart;
    const { desimal } = UKURAN[pilihan.ukuran];
    ctx.save();
    ctx.font = "600 13px 'Plus Jakarta Sans', sans-serif";
    ctx.fillStyle = TINTA;
    ctx.textBaseline = "middle";
    chart.getDatasetMeta(0).data.forEach((batang, i) => {
      ctx.fillText(angka(chart.data.datasets[0].data[i], desimal), batang.x + 8, batang.y);
    });
    ctx.restore();
  },
};

// ---------- Membuat chart ----------

Chart.defaults.font.family = "'Plus Jakarta Sans', system-ui, sans-serif";
Chart.defaults.font.size = 13;
Chart.defaults.color = TINTA_2;
Chart.defaults.maintainAspectRatio = false;
Chart.defaults.animation.duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 350;
Object.assign(Chart.defaults.plugins.tooltip, {
  backgroundColor: TINTA, padding: 10, cornerRadius: 6, boxPadding: 5, usePointStyle: true,
});

const judulSumbu = (text) => ({ display: true, text, color: TINTA_2, font: { weight: 600 } });

// 1. Line chart: tren produksi setiap sumber energi terbarukan
const chartLine = new Chart(el("chart-line"), {
  type: "line",
  data: {
    labels: DAFTAR_TAHUN,
    datasets: SUMBER.map((s) => ({
      label: s.nama,
      data: [],
      borderColor: s.warna,
      backgroundColor: s.warna,
      borderWidth: 2,
      borderJoinStyle: "round",
      borderCapStyle: "round",
      pointBorderColor: "#fff",
      pointBorderWidth: 2,
      pointHoverBorderColor: "#fff",
      pointHoverBorderWidth: 2,
      pointHoverRadius: 6,
    })),
  },
  options: {
    interaction: { mode: "index", intersect: false },
    scales: {
      x: { title: judulSumbu("Tahun"), grid: { display: false }, border: { color: GARIS }, ticks: { maxRotation: 0, autoSkipPadding: 16 } },
      y: {
        beginAtZero: true,
        title: judulSumbu("Produksi listrik (TWh)"),
        grid: { color: GARIS },
        border: { display: false },
        ticks: { maxTicksLimit: 7, callback: (v) => v.toLocaleString("id-ID") },
      },
    },
    plugins: {
      legend: {
        position: "top", align: "start",
        labels: {
          usePointStyle: true, pointStyle: "circle", boxWidth: 9, boxHeight: 9, padding: 14, color: TINTA,
          // sumber yang tidak pernah dipakai di wilayah ini tidak muncul di legenda
          filter: (item, d) => d.datasets[item.datasetIndex].data.some((v) => v > 0),
        },
      },
      tooltip: {
        itemSort: (a, b) => b.parsed.y - a.parsed.y,
        callbacks: { label: (c) => ` ${c.dataset.label}: ${angka(c.parsed.y, 2)} TWh` },
      },
    },
  },
  plugins: [penandaTahun, jarakLegenda],
});

// 2. Pie chart: komposisi energi terbarukan pada satu tahun
const chartPie = new Chart(el("chart-pie"), {
  type: "pie",
  data: { labels: [], datasets: [{ data: [], backgroundColor: [], borderColor: "#fff", borderWidth: 2 }] },
  options: {
    plugins: {
      legend: { display: false }, // legenda beserta persennya ditulis di HTML
      tooltip: { callbacks: { label: (c) => ` ${c.label}: ${angka(c.parsed, 2)} TWh` } },
    },
  },
  plugins: [labelPie],
});

// 3. Bar chart: perbandingan antarnegara
const chartBar = new Chart(el("chart-bar"), {
  type: "bar",
  data: { labels: [], datasets: [{ data: [], backgroundColor: [], borderRadius: 4, maxBarThickness: 22 }] },
  options: {
    indexAxis: "y",
    layout: { padding: { right: 56 } },
    scales: {
      x: {
        beginAtZero: true,
        title: judulSumbu(""),
        grid: { color: GARIS },
        border: { display: false },
        ticks: { maxTicksLimit: 7, maxRotation: 0, callback: (v) => v.toLocaleString("id-ID") },
      },
      y: { grid: { display: false }, border: { color: GARIS }, ticks: { color: TINTA, autoSkip: false } },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (c) => {
            const { desimal, satuan } = UKURAN[pilihan.ukuran];
            return ` ${angka(c.parsed.x, desimal)}${satuan}`;
          },
        },
      },
    },
  },
  plugins: [labelBar],
});

// ---------- Memperbarui tampilan ----------

function perbaruiKepala(data) {
  const { negara, tahun } = pilihan;
  const utama = sumberTerbesar(data);
  el("temuan").textContent = data.terbarukan
    ? `Pada ${tahun}, ${negara} menghasilkan ${twh(data.terbarukan)}\u00a0TWh energi terbarukan, ${angka(porsi(data, utama.kunci))}% dari ${utama.nama.toLowerCase()}`
    : `Belum ada produksi energi terbarukan yang tercatat di ${negara} pada ${tahun}`;
  el("tahun-teks").textContent = tahun;

  const awal = DATA_ENERGI.find((d) => d.negara === negara); // tahun pertama yang tersedia
  const perubahan = data.terbarukan - awal.terbarukan;
  const isi = [
    ["Produksi terbarukan", twh(data.terbarukan), "TWh"],
    ["Porsi dari total listrik", angka(data.persen_terbarukan), "%"],
    [`Perubahan sejak ${awal.tahun}`, (perubahan > 0 ? "+" : "") + twh(perubahan), "TWh"],
    ["Produksi per orang", angka(data.kwh_per_orang, 0), "kWh"],
  ];
  el("ringkasan").innerHTML = isi
    .map(([nama, nilai, satuan]) => `<div><dt>${nama}</dt><dd>${nilai} <small>${satuan}</small></dd></div>`)
    .join("");
}

function perbaruiLine() {
  const { negara, tahun } = pilihan;
  const deret = DAFTAR_TAHUN.map((t) => ambil(negara, t));
  const titik = DAFTAR_TAHUN.map((t) => (t === tahun ? 5 : 0)); // titik hanya di tahun terpilih

  chartLine.data.datasets.forEach((ds, i) => {
    ds.data = deret.map((d) => (d ? d[SUMBER[i].kunci] : null));
    ds.pointRadius = titik;
    ds.hidden = ds.data.every((v) => !v);
  });
  chartLine.update();

  const ada = deret.filter(Boolean);
  const awal = ada[0];
  const akhir = ada[ada.length - 1];
  const kosong = ada.every((d) => !d.terbarukan);
  el("wadah-line").hidden = kosong;
  el("judul-line").textContent = `Tren produksi energi terbarukan ${negara}`;
  el("ket-line").textContent = kosong
    ? `Dataset mencatat 0 TWh energi terbarukan di ${negara} untuk ${awal.tahun}–${akhir.tahun}. Pilih wilayah lain untuk melihat trennya.`
    : `Total produksi berubah dari ${twh(awal.terbarukan)} TWh pada ${awal.tahun} menjadi ${twh(akhir.terbarukan)} TWh pada ${akhir.tahun}.`;
  el("chart-line").setAttribute("aria-label", `Line chart. ${el("judul-line").textContent}. ${el("ket-line").textContent}`);
}

function perbaruiPie(data) {
  const { negara, tahun } = pilihan;
  const terpakai = SUMBER.filter((s) => data[s.kunci] > 0);
  chartPie.data.labels = terpakai.map((s) => s.nama);
  chartPie.data.datasets[0].data = terpakai.map((s) => data[s.kunci]);
  chartPie.data.datasets[0].backgroundColor = terpakai.map((s) => s.warna);
  chartPie.data.datasets[0].borderWidth = terpakai.length > 1 ? 2 : 0;
  chartPie.update();

  el("wadah-pie").hidden = terpakai.length === 0;
  el("legenda-pie").innerHTML = terpakai
    .map((s) => `<li><i style="background:${s.warna}"></i>${s.nama}<b>${angka(porsi(data, s.kunci))}%</b></li>`)
    .join("");

  el("judul-pie").textContent = `Komposisi energi terbarukan ${negara}, ${tahun}`;
  el("ket-pie").textContent = terpakai.length
    ? `Tenaga surya dan angin menyumbang ${angka(porsi(data, "surya") + porsi(data, "angin"))}% dari energi terbarukan.`
    : `Tidak ada komposisi untuk ditampilkan karena produksinya 0 TWh.`;
  el("chart-pie").setAttribute("aria-label", `Pie chart. ${el("judul-pie").textContent}. ${el("ket-pie").textContent}`);
}

function perbaruiBar() {
  const { negara, tahun, ukuran } = pilihan;
  const u = UKURAN[ukuran];
  const urut = DATA_ENERGI
    .filter((d) => d.tahun === tahun && d.negara !== ASEAN)
    .sort((a, b) => b[ukuran] - a[ukuran]);

  chartBar.data.labels = urut.map((d) => d.negara);
  chartBar.data.datasets[0].data = urut.map((d) => d[ukuran]);
  chartBar.data.datasets[0].backgroundColor = urut.map((d) =>
    negara === ASEAN ? "#257de0" : d.negara === negara ? "#1b64be" : "#9dc8f7");
  chartBar.options.scales.x.title.text = u.sumbu;
  chartBar.update();

  const teratas = urut[0];
  const peringkat = urut.findIndex((d) => d.negara === negara) + 1;
  el("judul-bar").textContent = `${u.nama} menurut negara, ${tahun}`;
  el("ket-bar").textContent =
    `${teratas.negara} tertinggi dengan ${angka(teratas[ukuran], u.desimal)}${u.satuan}.` +
    (peringkat > 1 ? ` ${negara} (batang biru tua) di urutan ${peringkat} dari ${urut.length} negara.` : "");
  el("chart-bar").setAttribute("aria-label", `Bar chart. ${el("judul-bar").textContent}. ${el("ket-bar").textContent}`);
}

function perbaruiTabel() {
  const baris = DATA_ENERGI.filter((d) => d.tahun === pilihan.tahun);
  el("judul-tabel").textContent = `Produksi energi terbarukan di ASEAN tahun ${pilihan.tahun}, dalam TWh`;
  el("kepala-tabel").innerHTML =
    `<tr><th scope="col">Wilayah</th>${SUMBER.map((s) => `<th scope="col">${s.nama}</th>`).join("")}` +
    `<th scope="col">Total terbarukan</th><th scope="col">Porsi dari total listrik (%)</th></tr>`;
  el("isi-tabel").innerHTML = baris
    .map((d) =>
      `<tr class="${d.negara === pilihan.negara ? "dipilih" : ""}"><th scope="row">${d.negara}</th>` +
      SUMBER.map((s) => `<td>${angka(d[s.kunci], 2)}</td>`).join("") +
      `<td>${angka(d.terbarukan, 2)}</td><td>${angka(d.persen_terbarukan)}</td></tr>`)
    .join("");
}

function perbaruiSemua() {
  // Negara yang datanya mulai belakangan (Timor-Leste, 2003) digeser ke tahun pertamanya.
  const tahunPertama = DATA_ENERGI.find((d) => d.negara === pilihan.negara).tahun;
  if (pilihan.tahun < tahunPertama) {
    pilihan.tahun = tahunPertama;
    el("tahun").value = tahunPertama;
  }
  const data = ambil(pilihan.negara, pilihan.tahun);
  perbaruiKepala(data);
  perbaruiLine();
  perbaruiPie(data);
  perbaruiBar();
  perbaruiTabel();
}

// ---------- Filter ----------

const daftarNegara = [...new Set(DATA_ENERGI.map((d) => d.negara))];
el("negara").innerHTML = daftarNegara
  .map((n) => `<option value="${n}">${n === ASEAN ? "ASEAN (11 negara)" : n}</option>`)
  .join("");
el("ukuran").innerHTML = Object.entries(UKURAN).map(([k, u]) => `<option value="${k}">${u.nama}</option>`).join("");

el("negara").value = pilihan.negara;
el("tahun").value = pilihan.tahun;
el("ukuran").value = pilihan.ukuran;

el("negara").addEventListener("change", (e) => { pilihan.negara = e.target.value; perbaruiSemua(); });
el("tahun").addEventListener("input", (e) => { pilihan.tahun = Number(e.target.value); perbaruiSemua(); });
el("ukuran").addEventListener("change", (e) => { pilihan.ukuran = e.target.value; perbaruiBar(); });
el("kontrol").addEventListener("submit", (e) => e.preventDefault());

perbaruiSemua();
document.fonts.ready.then(() => [chartLine, chartPie, chartBar].forEach((c) => c.update("none")));
