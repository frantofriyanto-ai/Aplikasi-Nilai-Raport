export const CODE_GS = `/**
 * ============================================================================
 * APLIKASI DAFTAR NILAI PER TP, PSAS, ABSENSI & CETAK RAPOR SD (APPS SCRIPT)
 * Mata Pelajaran: Agama, PKN, B. Indonesia, Matematika, IPAS, Seni, PJOK,
 *                 B. Inggris, B. Sunda, dan Kokurikuler
 * ============================================================================
 */

var SHEET_NILAI = 'Data_Nilai';
var SHEET_NILAI_TP_LEGACY = 'Nilai_TP';
var SHEET_NILAI_PSAS = 'Nilai_PSAS';
var SHEET_MASTER_TP = 'Master_TP';
var SHEET_ABSEN = 'Absensi';
var SHEET_KETERCAPAIAN = 'Ketercapaian_TP';
var SHEET_SETTING = 'Pengaturan';

var SUBJECT_KEYS = [
  'agama', 'pkn', 'bindo', 'matematika', 'ipas',
  'seni', 'pjok', 'binggris', 'bsunda', 'kokurikuler'
];

var SUBJECT_NAMES = {
  agama: 'Pendidikan Agama dan Budi Pekerti',
  pkn: 'Pendidikan Pancasila (PKN)',
  bindo: 'Bahasa Indonesia',
  matematika: 'Matematika',
  ipas: 'Ilmu Pengetahuan Alam dan Sosial (IPAS)',
  seni: 'Seni dan Budaya',
  pjok: 'Pendidikan Jasmani, Olahraga, dan Kesehatan',
  binggris: 'Bahasa Inggris',
  bsunda: 'Bahasa Sunda',
  kokurikuler: 'Kokurikuler (Projek Penguatan Profil Pelajar)'
};

var SUBJECT_TP_SHEETS = {
  agama: 'TP_Agama',
  pkn: 'TP_PKN',
  bindo: 'TP_BIndo',
  matematika: 'TP_MTK',
  ipas: 'TP_IPAS',
  seni: 'TP_Seni',
  pjok: 'TP_PJOK',
  binggris: 'TP_BIng',
  bsunda: 'TP_BSunda',
  kokurikuler: 'TP_Kokurikuler'
};

var SUBJECT_SHEET_TO_KEY = {
  'TP_Agama': 'agama',
  'TP_PKN': 'pkn',
  'TP_BIndo': 'bindo',
  'TP_MTK': 'matematika',
  'TP_IPAS': 'ipas',
  'TP_Seni': 'seni',
  'TP_PJOK': 'pjok',
  'TP_BIng': 'binggris',
  'TP_BSunda': 'bsunda',
  'TP_Kokurikuler': 'kokurikuler'
};

function getDefaultTpConfig_() {
  return {
    agama: [
      { id: 'agama-tp1', kode: 'TP 1', deskripsi: 'Membaca dan memahami makna ayat/doa pilihan dengan tartil dan benar' },
      { id: 'agama-tp2', kode: 'TP 2', deskripsi: 'Meneladani akhlak terpuji dalam kehidupan sehari-hari di sekolah dan rumah' },
      { id: 'agama-tp3', kode: 'TP 3', deskripsi: 'Mempraktikkan tata cara ibadah wajib dan sunnah secara tertib' }
    ],
    pkn: [
      { id: 'pkn-tp1', kode: 'TP 1', deskripsi: 'Mengidentifikasi nilai-nilai Pancasila dalam kehidupan bermasyarakat' },
      { id: 'pkn-tp2', kode: 'TP 2', deskripsi: 'Memahami norma, aturan, hak, dan kewajiban sebagai warga sekolah' },
      { id: 'pkn-tp3', kode: 'TP 3', deskripsi: 'Menunjukkan sikap toleransi dan menghargai keberagaman budaya Indonesia' }
    ],
    bindo: [
      { id: 'bindo-tp1', kode: 'TP 1', deskripsi: 'Menentukan ide pokok dan informasi penting dari teks bacaan' },
      { id: 'bindo-tp2', kode: 'TP 2', deskripsi: 'Menulis teks narasi dan deskripsi menggunakan ejaan yang tepat' },
      { id: 'bindo-tp3', kode: 'TP 3', deskripsi: 'Menyampaikan pendapat dan hasil diskusi secara lisan dengan santun' }
    ],
    matematika: [
      { id: 'matematika-tp1', kode: 'TP 1', deskripsi: 'Menyelesaikan operasi hitung bilangan cacah dan pecahan dalam soal cerita' },
      { id: 'matematika-tp2', kode: 'TP 2', deskripsi: 'Menghitung keliling, luas bangun datar, dan satuan pengukuran baku' },
      { id: 'matematika-tp3', kode: 'TP 3', deskripsi: 'Membaca dan menyajikan data sederhana dalam bentuk tabel dan diagram' }
    ],
    ipas: [
      { id: 'ipas-tp1', kode: 'TP 1', deskripsi: 'Menjelaskan sistem pernapasan, pencernaan, dan cara menjaga kesehatan organ' },
      { id: 'ipas-tp2', kode: 'TP 2', deskripsi: 'Menganalisis hubungan antarmakhluk hidup dalam ekosistem dan rantai makanan' },
      { id: 'ipas-tp3', kode: 'TP 3', deskripsi: 'Mengidentifikasi kondisi geografis, kekayaan alam, dan sejarah daerah sekitar' }
    ],
    seni: [
      { id: 'seni-tp1', kode: 'TP 1', deskripsi: 'Mengenal unsur rupa, ritme, dan pola ragam hias Nusantara' },
      { id: 'seni-tp2', kode: 'TP 2', deskripsi: 'Membuat karya seni rupa dua atau tiga dimensi secara kreatif' },
      { id: 'seni-tp3', kode: 'TP 3', deskripsi: 'Menyanyikan lagu daerah dengan tempo dan ekspresi yang sesuai' }
    ],
    pjok: [
      { id: 'pjok-tp1', kode: 'TP 1', deskripsi: 'Mempraktikkan variasi gerak dasar lokomotor, non-lokomotor, dan manipulatif' },
      { id: 'pjok-tp2', kode: 'TP 2', deskripsi: 'Menunjukkan sportivitas dan kerja sama dalam permainan bola kecil/besar' },
      { id: 'pjok-tp3', kode: 'TP 3', deskripsi: 'Menerapkan pola hidup bersih, sehat, dan kebugaran jasmani harian' }
    ],
    binggris: [
      { id: 'binggris-tp1', kode: 'TP 1', deskripsi: 'Memahami kosakata dan ungkapan sederhana tentang aktivitas sehari-hari' },
      { id: 'binggris-tp2', kode: 'TP 2', deskripsi: 'Merespons instruksi lisan dan dialog pendek dengan pelafalan tepat' },
      { id: 'binggris-tp3', kode: 'TP 3', deskripsi: 'Menulis kalimat sederhana sesuai konteks gambar dan tema pelajaran' }
    ],
    bsunda: [
      { id: 'bsunda-tp1', kode: 'TP 1', deskripsi: 'Ngaregepkeun jeung mahamkeun eusi carita pondok atawa pupuh Sunda' },
      { id: 'bsunda-tp2', kode: 'TP 2', deskripsi: 'Ngagunakeun tatakrama basa Sunda (undak-usuk basa) kalawan merenah' },
      { id: 'bsunda-tp3', kode: 'TP 3', deskripsi: 'Nulis jeung maca kalimah sederhana dina basa Sunda kalawan bener' }
    ],
    kokurikuler: [
      { id: 'kokurikuler-tp1', kode: 'TP 1', deskripsi: 'Berpartisipasi aktif dan bergotong royong dalam pelaksanaan projek kelas' },
      { id: 'kokurikuler-tp2', kode: 'TP 2', deskripsi: 'Mengembangkan kreativitas dan kemandirian dalam menyelesaikan produk projek' },
      { id: 'kokurikuler-tp3', kode: 'TP 3', deskripsi: 'Mempresentasikan hasil karya projek dan melakukan refleksi diri' }
    ]
  };
}

function getDefaultSettings_() {
  return {
    namaSekolah: 'SD Negeri 01 Harapan Bangsa',
    npsn: '20219845',
    alamatSekolah: 'Jl. Pendidikan No. 14, Kec. Sukajadi, Kota Bandung',
    kelas: 'V-A (Lima)',
    fase: 'Fase C',
    semester: '1 (Ganjil)',
    tahunAjaran: '2026/2027',
    waliKelas: 'Siti Aminah, S.Pd.SD',
    nipWaliKelas: '19860512 201001 2 014',
    kepalaSekolah: 'Drs. H. Bambang Sudjatmiko, M.Pd',
    nipKepalaSekolah: '19690318 199403 1 006',
    tanggalRapor: '19 Desember 2026',
    kota: 'Bandung',
    kktp: 75,
    hariEfektif: 112,
    bobotPsas: 30,
    bobotKehadiran: 10,
    bobotPerilaku: 10,
    bobotKerapihan: 10,
    absenIntegratedSubjects: SUBJECT_KEYS.slice()
  };
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('RaporKu SD')
    .addItem('Buka Aplikasi di Google Sheets', 'openWebDialog')
    .addItem('Sinkronkan & Hitung Ulang Sheet', 'sinkronkanUlangSheet')
    .addItem('Inisialisasi / Perbaiki Sheet Per Mapel', 'setupAwal')
    .addToUi();
}

function doGet() {
  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setTitle('RaporKu SD — Daftar Nilai TP, PSAS, Absensi & Rapor')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function openWebDialog() {
  var html = HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setWidth(1280)
    .setHeight(780);
  SpreadsheetApp.getUi().showModalDialog(html, 'RaporKu SD — Daftar Nilai TP, PSAS, Absensi & Rapor');
}

function setupAwal() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var defSet = getDefaultSettings_();

  // 1. Pengaturan (buat baru atau lengkapi kunci baru tanpa menghapus nilai lama)
  var shSetting = ss.getSheetByName(SHEET_SETTING) || ss.insertSheet(SHEET_SETTING);
  var defaultSettingRows = [
    ['Kunci', 'Nilai'],
    ['namaSekolah', defSet.namaSekolah],
    ['npsn', defSet.npsn],
    ['alamatSekolah', defSet.alamatSekolah],
    ['kelas', defSet.kelas],
    ['fase', defSet.fase],
    ['semester', defSet.semester],
    ['tahunAjaran', defSet.tahunAjaran],
    ['waliKelas', defSet.waliKelas],
    ['nipWaliKelas', defSet.nipWaliKelas],
    ['kepalaSekolah', defSet.kepalaSekolah],
    ['nipKepalaSekolah', defSet.nipKepalaSekolah],
    ['tanggalRapor', defSet.tanggalRapor],
    ['kota', defSet.kota],
    ['kktp', defSet.kktp],
    ['hariEfektif', defSet.hariEfektif],
    ['bobotPsas', defSet.bobotPsas],
    ['bobotKehadiran', defSet.bobotKehadiran],
    ['bobotPerilaku', defSet.bobotPerilaku],
    ['bobotKerapihan', defSet.bobotKerapihan],
    ['mapelIntegrasiAbsen', SUBJECT_KEYS.join(',')]
  ];
  if (shSetting.getLastRow() < 2) {
    shSetting.getRange(1, 1, defaultSettingRows.length, 2).setValues(defaultSettingRows);
    styleHeaderRow_(shSetting, 2);
  } else {
    var existingSettingVals = shSetting.getDataRange().getValues();
    var existingKeys = {};
    for (var es = 1; es < existingSettingVals.length; es++) {
      var ek = String(existingSettingVals[es][0] || '').trim();
      if (ek) existingKeys[ek] = true;
    }
    var toAppend = [];
    for (var ds = 1; ds < defaultSettingRows.length; ds++) {
      if (!existingKeys[defaultSettingRows[ds][0]]) {
        toAppend.push(defaultSettingRows[ds]);
      }
    }
    if (toAppend.length > 0) {
      shSetting.getRange(shSetting.getLastRow() + 1, 1, toAppend.length, 2).setValues(toAppend);
    }
  }

  // 2. Master_TP
  var shMasterTp = ss.getSheetByName(SHEET_MASTER_TP) || ss.insertSheet(SHEET_MASTER_TP);
  var defaultTp = getDefaultTpConfig_();
  if (shMasterTp.getLastRow() < 2) {
    var tpRows = [['MapelKey', 'ID_TP', 'Kode_TP', 'Deskripsi_TP', 'Mata Pelajaran']];
    for (var s = 0; s < SUBJECT_KEYS.length; s++) {
      var mk = SUBJECT_KEYS[s];
      var list = defaultTp[mk];
      for (var t = 0; t < list.length; t++) {
        tpRows.push([mk, list[t].id, list[t].kode, list[t].deskripsi, SUBJECT_NAMES[mk]]);
      }
    }
    shMasterTp.getRange(1, 1, tpRows.length, 5).setValues(tpRows);
    styleHeaderRow_(shMasterTp, 5);
  }

  // 3. Data_Nilai (Rekap Nilai Akhir 10 Mapel)
  var shNilai = ss.getSheetByName(SHEET_NILAI) || ss.insertSheet(SHEET_NILAI);
  var nilaiHeaders = [
    'ID', 'NIS', 'NISN', 'Nama Siswa', 'L/P',
    'Agama', 'PKN', 'Bahasa Indonesia', 'Matematika', 'IPAS',
    'Seni', 'PJOK', 'Bahasa Inggris', 'Bahasa Sunda', 'Kokurikuler',
    'Jumlah', 'Rata-rata', 'Predikat', 'Ekstrakurikuler', 'Predikat Ekskul', 'Catatan Wali Kelas', 'Kehadiran (%)', 'Perilaku', 'Kerapihan'
  ];
  if (shNilai.getLastRow() < 1) {
    shNilai.getRange(1, 1, 1, nilaiHeaders.length).setValues([nilaiHeaders]);
    styleHeaderRow_(shNilai, nilaiHeaders.length);
  }

  // 4. Nilai_PSAS (Rekap PSAS 10 Mapel)
  var shPsas = ss.getSheetByName(SHEET_NILAI_PSAS) || ss.insertSheet(SHEET_NILAI_PSAS);
  var psasHeaders = [
    'ID', 'NIS', 'Nama Siswa', 'L/P',
    'Agama', 'PKN', 'Bahasa Indonesia', 'Matematika', 'IPAS',
    'Seni', 'PJOK', 'Bahasa Inggris', 'Bahasa Sunda', 'Kokurikuler', 'Rata-rata PSAS'
  ];
  if (shPsas.getLastRow() < 1) {
    shPsas.getRange(1, 1, 1, psasHeaders.length).setValues([psasHeaders]);
    styleHeaderRow_(shPsas, psasHeaders.length);
  }

  // 5. Absensi & Sikap
  var shAbsen = ss.getSheetByName(SHEET_ABSEN) || ss.insertSheet(SHEET_ABSEN);
  var absenHeaders = [
    'ID', 'NIS', 'Nama Siswa', 'L/P',
    'Sakit (S)', 'Izin (I)', 'Tanpa Keterangan (A)',
    'Total Tidak Hadir', 'Hari Efektif', 'Total Hadir', 'Kehadiran (%)', 'Perilaku', 'Kerapihan'
  ];
  if (shAbsen.getLastRow() < 1) {
    shAbsen.getRange(1, 1, 1, absenHeaders.length).setValues([absenHeaders]);
    styleHeaderRow_(shAbsen, absenHeaders.length);
  }

  // 6. Ketercapaian_TP (T = Lulus, R = Tidak Lulus)
  var shKetercapaian = ss.getSheetByName(SHEET_KETERCAPAIAN) || ss.insertSheet(SHEET_KETERCAPAIAN);
  var ketercapaianHeaders = ['ID_Siswa', 'NISN', 'Nama Siswa', 'MapelKey', 'Mata Pelajaran', 'Nilai Rapor', 'TP 1', 'TP 2', 'TP 3', 'Jumlah T', 'Jumlah R', 'Validasi Nilai'];
  if (shKetercapaian.getLastRow() < 1) {
    shKetercapaian.getRange(1, 1, 1, ketercapaianHeaders.length).setValues([ketercapaianHeaders]);
    styleHeaderRow_(shKetercapaian, ketercapaianHeaders.length);
  }

  // 7. Pastikan 10 Sheet TP per Mata Pelajaran tersedia (TP_Agama s.d. TP_Kokurikuler)
  for (var sj = 0; sj < SUBJECT_KEYS.length; sj++) {
    var mKey = SUBJECT_KEYS[sj];
    var tpSheetName = SUBJECT_TP_SHEETS[mKey];
    var shSub = ss.getSheetByName(tpSheetName) || ss.insertSheet(tpSheetName);
    if (shSub.getLastRow() < 1) {
      var subHeader = buildSubjectTpHeaders_(defaultTp[mKey]);
      shSub.getRange(1, 1, 1, subHeader.length).setValues([subHeader]);
      styleHeaderRow_(shSub, subHeader.length);
    }
  }

  // Jika Data_Nilai sudah memiliki data siswa (upgrade dari versi lama), sinkronkan semua sheet per mapel
  if (shNilai.getLastRow() >= 2) {
    syncAllSheetsNow_();
    return;
  }

  // Seed data contoh awal jika sheet masih kosong
  var samples = [
    {
      id: 's-1', nis: '242501001', nisn: '0154829101', nama: 'Adelia Putri Rahmawati', jk: 'P',
      base: { agama: 92, pkn: 89, bindo: 91, matematika: 88, ipas: 90, seni: 94, pjok: 87, binggris: 90, bsunda: 88, kokurikuler: 93 },
      ekskul: 'Pramuka & Tari Tradisional', predEkskul: 'Sangat Baik',
      catatan: 'Menunjukkan ketekunan belajar yang sangat baik dan aktif dalam kegiatan kokurikuler.',
      sakit: 1, izin: 0, alpa: 0, perilaku: 'Sangat Baik', kerapihan: 'Sangat Baik'
    },
    {
      id: 's-2', nis: '242501002', nisn: '0154829102', nama: 'Bagas Pratama Nugraha', jk: 'L',
      base: { agama: 85, pkn: 82, bindo: 80, matematika: 86, ipas: 84, seni: 81, pjok: 92, binggris: 79, bsunda: 83, kokurikuler: 86 },
      ekskul: 'Pramuka & Futsal', predEkskul: 'Baik',
      catatan: 'Sangat menonjol pada bidang olahraga dan kerja sama tim.',
      sakit: 2, izin: 1, alpa: 0, perilaku: 'Baik', kerapihan: 'Baik'
    },
    {
      id: 's-3', nis: '242501003', nisn: '0154829103', nama: 'Citra Kirana Dewi', jk: 'P',
      base: { agama: 90, pkn: 88, bindo: 93, matematika: 84, ipas: 87, seni: 92, pjok: 85, binggris: 91, bsunda: 90, kokurikuler: 90 },
      ekskul: 'Pramuka & Melukis', predEkskul: 'Sangat Baik',
      catatan: 'Kreatif dalam karya seni dan lancar berkomunikasi dalam Bahasa Indonesia maupun Sunda.',
      sakit: 0, izin: 1, alpa: 0, perilaku: 'Sangat Baik', kerapihan: 'Baik'
    },
    {
      id: 's-4', nis: '242501004', nisn: '0154829104', nama: 'Dimas Aditya Maulana', jk: 'L',
      base: { agama: 80, pkn: 78, bindo: 76, matematika: 74, ipas: 77, seni: 82, pjok: 86, binggris: 73, bsunda: 79, kokurikuler: 82 },
      ekskul: 'Pramuka', predEkskul: 'Baik',
      catatan: 'Perlu pendampingan rutin pada latihan berhitung Matematika dan Bahasa Inggris.',
      sakit: 1, izin: 2, alpa: 1, perilaku: 'Cukup', kerapihan: 'Perlu Bimbingan'
    },
    {
      id: 's-5', nis: '242501005', nisn: '0154829105', nama: 'Farah Nabila Azzahra', jk: 'P',
      base: { agama: 95, pkn: 91, bindo: 92, matematika: 94, ipas: 93, seni: 89, pjok: 86, binggris: 92, bsunda: 89, kokurikuler: 95 },
      ekskul: 'Pramuka & Sains Club', predEkskul: 'Sangat Baik',
      catatan: 'Kehadiran penuh dan konsisten menguasai seluruh mata pelajaran dengan sangat memuaskan.',
      sakit: 0, izin: 0, alpa: 0, perilaku: 'Sangat Baik', kerapihan: 'Sangat Baik'
    }
  ];

  var sampleStudents = [];
  for (var i = 0; i < samples.length; i++) {
    var st = samples[i];
    var tpGrades = {};
    var psasGrades = {};
    var grades = {};
    for (var m = 0; m < SUBJECT_KEYS.length; m++) {
      var mkKey = SUBJECT_KEYS[m];
      var b = st.base[mkKey];
      var tpList = defaultTp[mkKey];
      var tp1 = Math.max(0, Math.min(100, b - 2));
      var tp2 = Math.max(0, Math.min(100, b + 1));
      var tp3 = Math.max(0, Math.min(100, b + 1));
      tpGrades[mkKey] = {};
      tpGrades[mkKey][tpList[0].id] = tp1;
      tpGrades[mkKey][tpList[1].id] = tp2;
      tpGrades[mkKey][tpList[2].id] = tp3;
      psasGrades[mkKey] = Math.max(0, Math.min(100, b + (i % 2 === 0 ? -1 : 1)));
      grades[mkKey] = b;
    }
    sampleStudents.push({
      id: st.id,
      nis: st.nis,
      nisn: st.nisn,
      nama: st.nama,
      jenisKelamin: st.jk,
      grades: grades,
      tpGrades: tpGrades,
      psasGrades: psasGrades,
      attendance: { sakit: st.sakit, izin: st.izin, alpa: st.alpa },
      perilaku: st.perilaku,
      kerapihan: st.kerapihan,
      ekstrakurikuler: st.ekskul,
      predikatEkskul: st.predEkskul,
      catatanWali: st.catatan
    });
  }

  saveAllData({
    settings: defSet,
    tpConfig: defaultTp,
    students: sampleStudents
  });
}

function buildSubjectTpHeaders_(tps) {
  var headers = ['ID_Siswa', 'NIS', 'NISN', 'Nama Siswa', 'L/P'];
  for (var i = 0; i < tps.length; i++) {
    headers.push(tps[i].kode || ('TP ' + (i + 1)));
  }
  headers.push('Rata TP', 'PSAS', 'Integrasi Absen', 'Kehadiran (%)', 'Perilaku', 'Kerapihan', 'Nilai Akhir', 'Predikat');
  for (var j = 0; j < tps.length; j++) {
    headers.push('Status ' + (tps[j].kode || ('TP ' + (j + 1))));
  }
  headers.push('Jumlah T', 'Jumlah R');
  return headers;
}

function getInitialData() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss.getSheetByName(SHEET_NILAI) || !ss.getSheetByName(SHEET_MASTER_TP) || !ss.getSheetByName(SHEET_NILAI_PSAS) || !ss.getSheetByName(SHEET_SETTING)) {
    setupAwal();
  }

  var shSetting = ss.getSheetByName(SHEET_SETTING);
  var settingVals = shSetting.getDataRange().getValues();
  var settings = getDefaultSettings_();
  for (var r = 1; r < settingVals.length; r++) {
    var k = String(settingVals[r][0] || '').trim();
    var v = settingVals[r][1];
    if (!k) continue;
    if (k === 'mapelIntegrasiAbsen' || k === 'absenIntegratedSubjects') {
      settings.absenIntegratedSubjects = normalizeAbsenSubjects_(v);
    } else if (v !== undefined && v !== '') {
      settings[k] = (k === 'kktp' || k === 'hariEfektif' || k === 'bobotPsas' || k === 'bobotKehadiran' || k === 'bobotPerilaku' || k === 'bobotKerapihan') ? Number(v) : String(v);
    }
  }
  settings.absenIntegratedSubjects = normalizeAbsenSubjects_(settings.absenIntegratedSubjects);

  // Master_TP
  var shMasterTp = ss.getSheetByName(SHEET_MASTER_TP);
  var tpConfig = getDefaultTpConfig_();
  var masterVals = shMasterTp.getDataRange().getValues();
  if (masterVals.length > 1) {
    var parsedTp = {};
    for (var sk = 0; sk < SUBJECT_KEYS.length; sk++) parsedTp[SUBJECT_KEYS[sk]] = [];
    for (var m = 1; m < masterVals.length; m++) {
      var mk = String(masterVals[m][0] || '').trim();
      var tpId = String(masterVals[m][1] || '').trim();
      var tpKode = String(masterVals[m][2] || '').trim();
      var tpDesc = String(masterVals[m][3] || '').trim();
      if (parsedTp[mk] && tpId) {
        parsedTp[mk].push({ id: tpId, kode: tpKode || ('TP ' + (parsedTp[mk].length + 1)), deskripsi: tpDesc });
      }
    }
    for (var sk2 = 0; sk2 < SUBJECT_KEYS.length; sk2++) {
      var keyCheck = SUBJECT_KEYS[sk2];
      if (parsedTp[keyCheck].length > 0) tpConfig[keyCheck] = parsedTp[keyCheck];
    }
  }

  // Nilai_PSAS
  var shPsas = ss.getSheetByName(SHEET_NILAI_PSAS);
  var psasVals = shPsas.getDataRange().getValues();
  var psasMap = {};
  for (var p = 1; p < psasVals.length; p++) {
    var rP = psasVals[p];
    var idP = String(rP[0] || '');
    if (!idP) continue;
    psasMap[idP] = {
      agama: Number(rP[4]) || 0, pkn: Number(rP[5]) || 0, bindo: Number(rP[6]) || 0,
      matematika: Number(rP[7]) || 0, ipas: Number(rP[8]) || 0, seni: Number(rP[9]) || 0,
      pjok: Number(rP[10]) || 0, binggris: Number(rP[11]) || 0, bsunda: Number(rP[12]) || 0,
      kokurikuler: Number(rP[13]) || 0
    };
  }

  // Baca Nilai TP dari 10 sheet per mata pelajaran (TP_Agama s.d. TP_Kokurikuler)
  var tpScoresMap = {};
  var foundAnyPerSubjectSheet = false;
  for (var sj = 0; sj < SUBJECT_KEYS.length; sj++) {
    var mKey = SUBJECT_KEYS[sj];
    var shSubTp = ss.getSheetByName(SUBJECT_TP_SHEETS[mKey]);
    if (!shSubTp || shSubTp.getLastRow() < 2) continue;
    foundAnyPerSubjectSheet = true;
    var subVals = shSubTp.getDataRange().getValues();
    var subHeaders = subVals[0] || [];
    var listTp = tpConfig[mKey] || [];
    // Deteksi kolom TP (mulai indeks 5, berhenti sebelum 'Rata TP')
    var rataTpColIdx = -1;
    for (var hc = 0; hc < subHeaders.length; hc++) {
      if (String(subHeaders[hc] || '').trim() === 'Rata TP') {
        rataTpColIdx = hc;
        break;
      }
    }
    var tpStartCol = 5;
    var availableTpCols = rataTpColIdx > tpStartCol ? (rataTpColIdx - tpStartCol) : listTp.length;
    for (var sr = 1; sr < subVals.length; sr++) {
      var rSub = subVals[sr];
      var sId = String(rSub[0] || '').trim();
      if (!sId) continue;
      if (!tpScoresMap[sId]) tpScoresMap[sId] = {};
      var objSub = {};
      for (var ti = 0; ti < listTp.length; ti++) {
        if (ti < availableTpCols) {
          objSub[listTp[ti].id] = Number(rSub[tpStartCol + ti]) || 0;
        }
      }
      tpScoresMap[sId][mKey] = objSub;
    }
  }

  // Fallback migrasi dari sheet Nilai_TP lama jika sheet per mapel belum ada isinya
  if (!foundAnyPerSubjectSheet) {
    var shLegacyTp = ss.getSheetByName(SHEET_NILAI_TP_LEGACY);
    if (shLegacyTp && shLegacyTp.getLastRow() > 1) {
      var tpVals = shLegacyTp.getDataRange().getValues();
      for (var t = 1; t < tpVals.length; t++) {
        var rTp = tpVals[t];
        var sIdLeg = String(rTp[0] || '').trim();
        var mKeyLeg = String(rTp[3] || '').trim();
        if (!sIdLeg || !mKeyLeg || !tpConfig[mKeyLeg]) continue;
        if (!tpScoresMap[sIdLeg]) tpScoresMap[sIdLeg] = {};
        var scoreObj = {};
        var listTpLeg = tpConfig[mKeyLeg];
        for (var idxTp = 0; idxTp < listTpLeg.length; idxTp++) {
          scoreObj[listTpLeg[idxTp].id] = Number(rTp[5 + idxTp]) || 0;
        }
        tpScoresMap[sIdLeg][mKeyLeg] = scoreObj;
      }
    }
  }

  // Absensi & Sikap
  var shAbsen = ss.getSheetByName(SHEET_ABSEN);
  var absenVals = shAbsen.getDataRange().getValues();
  var absenMap = {};
  var attitudeMap = {};
  for (var a = 1; a < absenVals.length; a++) {
    var rowA = absenVals[a];
    var idA = String(rowA[0] || '');
    if (!idA) continue;
    absenMap[idA] = { sakit: Number(rowA[4]) || 0, izin: Number(rowA[5]) || 0, alpa: Number(rowA[6]) || 0 };
    attitudeMap[idA] = {
      perilaku: rowA[11] !== undefined && rowA[11] !== '' ? normalizeAttitude_(rowA[11]) : '',
      kerapihan: rowA[12] !== undefined && rowA[12] !== '' ? normalizeAttitude_(rowA[12]) : ''
    };
  }

  // Data_Nilai
  var shNilai = ss.getSheetByName(SHEET_NILAI);
  var nilaiVals = shNilai.getDataRange().getValues();
  var students = [];
  var hariEfektif = Number(settings.hariEfektif) || 112;
  var w = normalizeWeights_(settings);

  for (var i = 1; i < nilaiVals.length; i++) {
    var row = nilaiVals[i];
    var id = String(row[0] || ('s-' + i));
    var nama = String(row[3] || '').trim();
    if (!nama) continue;

    var baseGrades = {
      agama: Number(row[5]) || 0, pkn: Number(row[6]) || 0, bindo: Number(row[7]) || 0,
      matematika: Number(row[8]) || 0, ipas: Number(row[9]) || 0, seni: Number(row[10]) || 0,
      pjok: Number(row[11]) || 0, binggris: Number(row[12]) || 0, bsunda: Number(row[13]) || 0,
      kokurikuler: Number(row[14]) || 0
    };
    var stPsas = psasMap[id] || baseGrades;
    var stAtt = absenMap[id] || { sakit: 0, izin: 0, alpa: 0 };
    var stAbsent = (Number(stAtt.sakit) || 0) + (Number(stAtt.izin) || 0) + (Number(stAtt.alpa) || 0);
    var stHadir = Math.max(0, hariEfektif - stAbsent);
    var stPersen = hariEfektif > 0 ? (stHadir / hariEfektif) * 100 : 100;

    var attMapItem = attitudeMap[id] || {};
    var stPerilaku = normalizeAttitude_(attMapItem.perilaku || row[22] || 'Baik');
    var stKerapihan = normalizeAttitude_(attMapItem.kerapihan || row[23] || 'Baik');
    var prScore = getAttitudeScore_(stPerilaku);
    var krScore = getAttitudeScore_(stKerapihan);

    var stTpGrades = {};
    for (var kIdx = 0; kIdx < SUBJECT_KEYS.length; kIdx++) {
      var mkKey = SUBJECT_KEYS[kIdx];
      var existingSubTp = (tpScoresMap[id] && tpScoresMap[id][mkKey]) ? tpScoresMap[id][mkKey] : null;
      var tpList = tpConfig[mkKey];
      var mapSub = {};
      var sumSub = 0;
      for (var tpI = 0; tpI < tpList.length; tpI++) {
        var tpItem = tpList[tpI];
        var vScore = existingSubTp && existingSubTp[tpItem.id] !== undefined ? Number(existingSubTp[tpItem.id]) : baseGrades[mkKey];
        mapSub[tpItem.id] = vScore;
        sumSub += vScore;
      }
      stTpGrades[mkKey] = mapSub;
      if (tpList.length > 0) {
        var avgTpVal = sumSub / tpList.length;
        var useAbsen = isSubjectAbsenIntegrated_(mkKey, settings);
        baseGrades[mkKey] = calcSubjectFinalScore_(avgTpVal, Number(stPsas[mkKey]) || 0, stPersen, prScore, krScore, w, useAbsen);
      }
    }

    students.push({
      id: id, nis: String(row[1] || ''), nisn: String(row[2] || ''), nama: nama,
      jenisKelamin: String(row[4] || 'L') === 'P' ? 'P' : 'L',
      grades: baseGrades, tpGrades: stTpGrades, psasGrades: stPsas,
      attendance: stAtt,
      perilaku: stPerilaku,
      kerapihan: stKerapihan,
      ekstrakurikuler: String(row[18] || 'Pramuka'),
      predikatEkskul: String(row[19] || 'Baik'),
      catatanWali: String(row[20] || '')
    });
  }

  var activeEmail = '';
  try { activeEmail = Session.getActiveUser().getEmail() || ''; } catch (e) {}

  return { settings: settings, tpConfig: tpConfig, students: students, activeUserEmail: activeEmail };
}

function writeMatrixToSheet_(sheet, matrix) {
  if (!sheet || !matrix || matrix.length === 0 || !matrix[0] || matrix[0].length === 0) return;
  var rows = matrix.length;
  var cols = matrix[0].length;
  sheet.getRange(1, 1, rows, cols).setValues(matrix);
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow > rows && lastCol > 0) {
    sheet.getRange(rows + 1, 1, lastRow - rows, Math.max(lastCol, cols)).clearContent();
  }
  if (lastCol > cols && rows > 0) {
    sheet.getRange(1, cols + 1, rows, lastCol - cols).clearContent();
  }
}

function saveAllData(payload) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss.getSheetByName(SHEET_NILAI) || !ss.getSheetByName(SHEET_MASTER_TP) || !ss.getSheetByName(SHEET_NILAI_PSAS) || !ss.getSheetByName(SHEET_SETTING)) {
      setupAwal();
    }

    var settings = payload.settings || getDefaultSettings_();
    var tpConfig = payload.tpConfig || getDefaultTpConfig_();
    var students = payload.students || [];
    var kktp = Number(settings.kktp) || 75;
    var hariEfektif = Number(settings.hariEfektif) || 112;
    var w = normalizeWeights_(settings);
    var absenIntegratedList = normalizeAbsenSubjects_(
      settings.absenIntegratedSubjects !== undefined ? settings.absenIntegratedSubjects : settings.mapelIntegrasiAbsen
    );
    settings.absenIntegratedSubjects = absenIntegratedList;

    // 1. Pengaturan
    var shSetting = ss.getSheetByName(SHEET_SETTING);
    var settingKeys = [
      'namaSekolah', 'npsn', 'alamatSekolah', 'kelas', 'fase',
      'semester', 'tahunAjaran', 'waliKelas', 'nipWaliKelas',
      'kepalaSekolah', 'nipKepalaSekolah', 'tanggalRapor', 'kota',
      'kktp', 'hariEfektif', 'bobotPsas', 'bobotKehadiran', 'bobotPerilaku', 'bobotKerapihan'
    ];
    var settingMatrix = [['Kunci', 'Nilai']];
    for (var s = 0; s < settingKeys.length; s++) {
      var key = settingKeys[s];
      settingMatrix.push([key, settings[key] !== undefined ? settings[key] : '']);
    }
    settingMatrix.push(['mapelIntegrasiAbsen', absenIntegratedList.length > 0 ? absenIntegratedList.join(',') : 'none']);
    writeMatrixToSheet_(shSetting, settingMatrix);
    styleHeaderRow_(shSetting, 2);

    // 2. Master_TP
    var shMasterTp = ss.getSheetByName(SHEET_MASTER_TP);
    var masterMatrix = [['MapelKey', 'ID_TP', 'Kode_TP', 'Deskripsi_TP', 'Mata Pelajaran']];
    var maxTpCount = 1;
    for (var mkIdx = 0; mkIdx < SUBJECT_KEYS.length; mkIdx++) {
      var mk = SUBJECT_KEYS[mkIdx];
      var list = tpConfig[mk] || [];
      if (list.length > maxTpCount) maxTpCount = list.length;
      for (var tpIdx = 0; tpIdx < list.length; tpIdx++) {
        masterMatrix.push([mk, list[tpIdx].id, list[tpIdx].kode, list[tpIdx].deskripsi, SUBJECT_NAMES[mk]]);
      }
    }
    writeMatrixToSheet_(shMasterTp, masterMatrix);
    styleHeaderRow_(shMasterTp, 5);

    // 3. Siapkan matriks Rekap & Per Mapel
    var shNilai = ss.getSheetByName(SHEET_NILAI) || ss.insertSheet(SHEET_NILAI);
    var shPsas = ss.getSheetByName(SHEET_NILAI_PSAS) || ss.insertSheet(SHEET_NILAI_PSAS);
    var shAbsen = ss.getSheetByName(SHEET_ABSEN) || ss.insertSheet(SHEET_ABSEN);
    var shKetercapaian = ss.getSheetByName(SHEET_KETERCAPAIAN) || ss.insertSheet(SHEET_KETERCAPAIAN);

    var nilaiHeaders = [
      'ID', 'NIS', 'NISN', 'Nama Siswa', 'L/P',
      'Agama', 'PKN', 'Bahasa Indonesia', 'Matematika', 'IPAS',
      'Seni', 'PJOK', 'Bahasa Inggris', 'Bahasa Sunda', 'Kokurikuler',
      'Jumlah', 'Rata-rata', 'Predikat', 'Ekstrakurikuler', 'Predikat Ekskul', 'Catatan Wali Kelas', 'Kehadiran (%)', 'Perilaku', 'Kerapihan'
    ];
    var psasHeaders = [
      'ID', 'NIS', 'Nama Siswa', 'L/P',
      'Agama', 'PKN', 'Bahasa Indonesia', 'Matematika', 'IPAS',
      'Seni', 'PJOK', 'Bahasa Inggris', 'Bahasa Sunda', 'Kokurikuler', 'Rata-rata PSAS'
    ];
    var ketercapaianHeaders = ['ID_Siswa', 'NISN', 'Nama Siswa', 'MapelKey', 'Mata Pelajaran', 'Nilai Rapor'];
    for (var h2 = 1; h2 <= maxTpCount; h2++) ketercapaianHeaders.push('TP ' + h2);
    ketercapaianHeaders.push('Jumlah T', 'Jumlah R', 'Validasi Nilai');

    var absenHeaders = [
      'ID', 'NIS', 'Nama Siswa', 'L/P',
      'Sakit (S)', 'Izin (I)', 'Tanpa Keterangan (A)',
      'Total Tidak Hadir', 'Hari Efektif', 'Total Hadir', 'Kehadiran (%)', 'Perilaku', 'Kerapihan'
    ];

    var nilaiMatrix = [nilaiHeaders];
    var psasMatrix = [psasHeaders];
    var ketercapaianMatrix = [ketercapaianHeaders];
    var absenMatrix = [absenHeaders];

    var perSubjectMatrices = {};
    for (var psIdx = 0; psIdx < SUBJECT_KEYS.length; psIdx++) {
      var psKey = SUBJECT_KEYS[psIdx];
      perSubjectMatrices[psKey] = [buildSubjectTpHeaders_(tpConfig[psKey] || [])];
    }

    for (var i = 0; i < students.length; i++) {
      var st = students[i];
      var g = st.grades || {};
      var stTp = st.tpGrades || {};
      var stPsas = st.psasGrades || {};
      var att = st.attendance || {};
      var sakit = Number(att.sakit) || 0;
      var izin = Number(att.izin) || 0;
      var alpa = Number(att.alpa) || 0;
      var totalAbsen = sakit + izin + alpa;
      var hadir = Math.max(0, hariEfektif - totalAbsen);
      var rawPersen = hariEfektif > 0 ? (hadir / hariEfektif) * 100 : 100;
      var persen = Number(rawPersen.toFixed(1));
      var stPerilaku = normalizeAttitude_(st.perilaku || 'Baik');
      var stKerapihan = normalizeAttitude_(st.kerapihan || 'Baik');
      var prScore = getAttitudeScore_(stPerilaku);
      var krScore = getAttitudeScore_(stKerapihan);

      var jumlah = 0;
      var jumlahPsas = 0;
      var subFinals = {};
      var subPsas = {};

      for (var mIdx = 0; mIdx < SUBJECT_KEYS.length; mIdx++) {
        var mKey = SUBJECT_KEYS[mIdx];
        var tps = tpConfig[mKey] || [];
        var useAbsen = absenIntegratedList.indexOf(mKey) !== -1;

        var subRow = [st.id, st.nis || '', st.nisn || '', st.nama || '', st.jenisKelamin || 'L'];
        var ketFlags = [];
        var countT = 0;
        var countR = 0;
        var tpValid = true;
        var tpSum = 0;

        for (var tIdx = 0; tIdx < tps.length; tIdx++) {
          var tpObj = tps[tIdx];
          var val = (stTp[mKey] && stTp[mKey][tpObj.id] !== undefined) ? (Number(stTp[mKey][tpObj.id]) || 0) : (Number(g[mKey]) || 0);
          subRow.push(val);
          tpSum += val;
          if (val < 0 || val > 100) tpValid = false;
          if (val >= kktp) { ketFlags.push('T'); countT++; } else { ketFlags.push('R'); countR++; }
        }

        var rawRataTp = tps.length > 0 ? (tpSum / tps.length) : (Number(g[mKey]) || 0);
        var rataTpVal = Number(rawRataTp.toFixed(1));
        var psasVal = stPsas[mKey] !== undefined ? (Number(stPsas[mKey]) || 0) : (Number(g[mKey]) || 0);
        var finalScore = calcSubjectFinalScore_(rawRataTp, psasVal, rawPersen, prScore, krScore, w, useAbsen);
        var finalPred = getPredikatLabel_(finalScore, kktp);

        subRow.push(
          rataTpVal,
          psasVal,
          useAbsen ? ('Ya (Hadir ' + w.bobotKehadiran + '% + Sikap ' + (w.bobotPerilaku + w.bobotKerapihan) + '%)') : 'Tidak (0%)',
          persen,
          stPerilaku,
          stKerapihan,
          finalScore,
          finalPred
        );
        for (var kf1 = 0; kf1 < ketFlags.length; kf1++) subRow.push(ketFlags[kf1]);
        subRow.push(countT, countR);
        perSubjectMatrices[mKey].push(subRow);

        // Rekap Ketercapaian_TP
        var ketRow = [st.id, st.nisn || '', st.nama || '', mKey, SUBJECT_NAMES[mKey], finalScore];
        for (var cIdx = 0; cIdx < maxTpCount; cIdx++) {
          ketRow.push(cIdx < ketFlags.length ? ketFlags[cIdx] : '');
        }
        ketRow.push(countT, countR, (tpValid && finalScore >= 0 && finalScore <= 100) ? 'Valid' : 'Cek Nilai');
        ketercapaianMatrix.push(ketRow);

        subFinals[mKey] = finalScore;
        subPsas[mKey] = psasVal;
        jumlah += finalScore;
        jumlahPsas += psasVal;
      }

      var rata = Number((jumlah / 10).toFixed(2));
      var pred = getPredikatLabel_(rata, kktp);
      nilaiMatrix.push([
        st.id, st.nis || '', st.nisn || '', st.nama || '', st.jenisKelamin || 'L',
        subFinals.agama, subFinals.pkn, subFinals.bindo, subFinals.matematika, subFinals.ipas,
        subFinals.seni, subFinals.pjok, subFinals.binggris, subFinals.bsunda, subFinals.kokurikuler,
        jumlah, rata, pred, st.ekstrakurikuler || '', st.predikatEkskul || 'Baik', st.catatanWali || '', persen, stPerilaku, stKerapihan
      ]);

      psasMatrix.push([
        st.id, st.nis || '', st.nama || '', st.jenisKelamin || 'L',
        subPsas.agama, subPsas.pkn, subPsas.bindo, subPsas.matematika, subPsas.ipas,
        subPsas.seni, subPsas.pjok, subPsas.binggris, subPsas.bsunda, subPsas.kokurikuler,
        Number((jumlahPsas / 10).toFixed(2))
      ]);

      absenMatrix.push([st.id, st.nis || '', st.nama || '', st.jenisKelamin || 'L', sakit, izin, alpa, totalAbsen, hariEfektif, hadir, persen, stPerilaku, stKerapihan]);
    }

    writeMatrixToSheet_(shNilai, nilaiMatrix);
    styleHeaderRow_(shNilai, nilaiHeaders.length);

    writeMatrixToSheet_(shPsas, psasMatrix);
    styleHeaderRow_(shPsas, psasHeaders.length);

    writeMatrixToSheet_(shAbsen, absenMatrix);
    styleHeaderRow_(shAbsen, absenHeaders.length);

    writeMatrixToSheet_(shKetercapaian, ketercapaianMatrix);
    styleHeaderRow_(shKetercapaian, ketercapaianHeaders.length);

    // Tulis 10 Sheet TP per Mata Pelajaran
    for (var wIdx = 0; wIdx < SUBJECT_KEYS.length; wIdx++) {
      var wKey = SUBJECT_KEYS[wIdx];
      var shName = SUBJECT_TP_SHEETS[wKey];
      var shMapel = ss.getSheetByName(shName) || ss.insertSheet(shName);
      var mat = perSubjectMatrices[wKey];
      var colLen = mat[0].length;
      writeMatrixToSheet_(shMapel, mat);
      styleHeaderRow_(shMapel, colLen);
    }

    // Hapus sheet Nilai_TP campuran versi lama setelah migrasi ke 10 sheet per mapel selesai
    var oldMixedTpSheet = ss.getSheetByName(SHEET_NILAI_TP_LEGACY);
    if (oldMixedTpSheet) {
      try { ss.deleteSheet(oldMixedTpSheet); } catch (delErr) {}
    }

    var tz = 'GMT+7';
    try { tz = Session.getScriptTimeZone() || 'GMT+7'; } catch (e) {}

    return {
      success: true,
      count: students.length,
      updatedAt: Utilities.formatDate(new Date(), tz, 'dd/MM/yyyy HH:mm:ss')
    };
  } finally {
    lock.releaseLock();
  }
}

function sinkronkanUlangSheet() {
  syncAllSheetsNow_();
  try {
    SpreadsheetApp.getUi().alert('Sinkronisasi selesai! Seluruh sheet TP per mata pelajaran, PSAS, kehadiran, sikap, dan Nilai Akhir telah dihitung ulang.');
  } catch (e) {}
}

function syncAllSheetsNow_() {
  var data = getInitialData();
  saveAllData(data);
}

function onEdit(e) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return;
  try {
    if (!e || !e.range) return;
    var sheet = e.range.getSheet();
    var sheetName = sheet.getName();
    var rowStart = e.range.getRow();
    var numRows = e.range.getNumRows();
    var rowEnd = rowStart + numRows - 1;
    var colStart = e.range.getColumn();
    var numCols = e.range.getNumColumns();
    var colEnd = colStart + numCols - 1;
    if (rowEnd <= 1) return;

    if (sheetName === SHEET_SETTING || sheetName === SHEET_MASTER_TP || sheetName === SHEET_NILAI_PSAS || sheetName === SHEET_ABSEN) {
      syncAllSheetsNow_();
      return;
    }

    var editedMapelKey = SUBJECT_SHEET_TO_KEY[sheetName];
    if (editedMapelKey) {
      var meta = syncFromSubjectTpSheet_(sheet, editedMapelKey, Math.max(2, rowStart), rowEnd, colStart, colEnd);
      if (meta && meta.attitudeChanged) {
        syncAllSheetsNow_();
      } else {
        syncSubjectRowsInPlace_(sheet.getParent(), sheet, editedMapelKey, Math.max(2, rowStart), rowEnd);
      }
      return;
    }

    if (sheetName === SHEET_NILAI) {
      var startR = Math.max(2, rowStart);
      var hasNamedRow = false;
      for (var r = startR; r <= rowEnd; r++) {
        var namaCell = String(sheet.getRange(r, 4).getValue() || '').trim();
        if (namaCell) {
          hasNamedRow = true;
          var idCell = String(sheet.getRange(r, 1).getValue() || '').trim();
          if (!idCell) {
            sheet.getRange(r, 1).setValue('s-' + new Date().getTime() + '-' + r);
          }
        }
      }
      if (!hasNamedRow) return;

      if (!(colEnd < 6 || colStart > 15)) {
        applyDirectDataNilaiEdit_(sheet, startR, rowEnd, Math.max(6, colStart), Math.min(15, colEnd));
      }
      if (!(colEnd < 23 || colStart > 24)) {
        syncAttitudeFromDataNilai_(sheet, startR, rowEnd);
      }
      syncAllSheetsNow_();
    }
  } catch (err) {
    // Hindari error popup saat edit manual di sheet
  } finally {
    lock.releaseLock();
  }
}

function syncAttitudeFromDataNilai_(shNilai, rowStart, rowEnd) {
  var ss = shNilai.getParent();
  var shAbsen = ss.getSheetByName(SHEET_ABSEN);
  if (!shAbsen) return;
  var abVals = shAbsen.getDataRange().getValues();
  var absenRowById = {};
  for (var a = 1; a < abVals.length; a++) {
    var aid = String(abVals[a][0] || '').trim();
    if (aid) absenRowById[aid] = a + 1;
  }
  for (var r = rowStart; r <= rowEnd; r++) {
    var stId = String(shNilai.getRange(r, 1).getValue() || '').trim();
    var targetRow = absenRowById[stId];
    if (!stId || !targetRow) continue;
    var pr = normalizeAttitude_(shNilai.getRange(r, 23).getValue());
    var kr = normalizeAttitude_(shNilai.getRange(r, 24).getValue());
    shAbsen.getRange(targetRow, 12).setValue(pr);
    shAbsen.getRange(targetRow, 13).setValue(kr);
  }
}

function syncFromSubjectTpSheet_(shMapel, mKey, rowStart, rowEnd, colStart, colEnd) {
  var ss = shMapel.getParent();
  var lastCol = shMapel.getLastColumn();
  if (lastCol < 6) return { attitudeChanged: false };
  var headers = shMapel.getRange(1, 1, 1, lastCol).getValues()[0];
  var psasCol = -1;
  var perilakuCol = -1;
  var kerapihanCol = -1;
  for (var c = 0; c < headers.length; c++) {
    var h = String(headers[c] || '').trim();
    if (h === 'PSAS') psasCol = c + 1;
    else if (h === 'Perilaku') perilakuCol = c + 1;
    else if (h === 'Kerapihan') kerapihanCol = c + 1;
  }

  var subjIdx = SUBJECT_KEYS.indexOf(mKey);
  if (psasCol !== -1 && colStart <= psasCol && colEnd >= psasCol && subjIdx !== -1) {
    var shPsas = ss.getSheetByName(SHEET_NILAI_PSAS);
    if (shPsas) {
      var psasVals = shPsas.getDataRange().getValues();
      var psasRowById = {};
      for (var p = 1; p < psasVals.length; p++) {
        var pid = String(psasVals[p][0] || '').trim();
        if (pid) psasRowById[pid] = p + 1;
      }
      for (var r = rowStart; r <= rowEnd; r++) {
        var stId = String(shMapel.getRange(r, 1).getValue() || '').trim();
        if (!stId || !psasRowById[stId]) continue;
        var val = Math.max(0, Math.min(100, Number(shMapel.getRange(r, psasCol).getValue()) || 0));
        shPsas.getRange(psasRowById[stId], 5 + subjIdx).setValue(val);
      }
    }
  }

  var editedPerilaku = perilakuCol !== -1 && colStart <= perilakuCol && colEnd >= perilakuCol;
  var editedKerapihan = kerapihanCol !== -1 && colStart <= kerapihanCol && colEnd >= kerapihanCol;
  if (editedPerilaku || editedKerapihan) {
    var shAbsen = ss.getSheetByName(SHEET_ABSEN);
    if (shAbsen) {
      var abVals = shAbsen.getDataRange().getValues();
      var absenRowById = {};
      for (var a = 1; a < abVals.length; a++) {
        var aid = String(abVals[a][0] || '').trim();
        if (aid) absenRowById[aid] = a + 1;
      }
      for (var r2 = rowStart; r2 <= rowEnd; r2++) {
        var stId2 = String(shMapel.getRange(r2, 1).getValue() || '').trim();
        var tRow = absenRowById[stId2];
        if (!stId2 || !tRow) continue;
        if (editedPerilaku) shAbsen.getRange(tRow, 12).setValue(normalizeAttitude_(shMapel.getRange(r2, perilakuCol).getValue()));
        if (editedKerapihan) shAbsen.getRange(tRow, 13).setValue(normalizeAttitude_(shMapel.getRange(r2, kerapihanCol).getValue()));
      }
    }
    return { attitudeChanged: true };
  }
  return { attitudeChanged: false };
}

function syncSubjectRowsInPlace_(ss, shMapel, mKey, rowStart, rowEnd) {
  var subjIdx = SUBJECT_KEYS.indexOf(mKey);
  if (subjIdx === -1) { syncAllSheetsNow_(); return; }

  var lastCol = shMapel.getLastColumn();
  if (lastCol < 12) { syncAllSheetsNow_(); return; }
  var headers = shMapel.getRange(1, 1, 1, lastCol).getValues()[0];
  var rataCol = -1, psasCol = -1, integrasiCol = -1, akhirCol = -1;
  for (var hc = 0; hc < headers.length; hc++) {
    var h = String(headers[hc] || '').trim();
    if (h === 'Rata TP' && rataCol === -1) rataCol = hc + 1;
    else if (h === 'PSAS') psasCol = hc + 1;
    else if (h === 'Integrasi Absen') integrasiCol = hc + 1;
    else if (h === 'Nilai Akhir') akhirCol = hc + 1;
  }
  var tpCount = rataCol > 6 ? (rataCol - 6) : 0;
  if (rataCol === -1 || psasCol === -1 || akhirCol === -1 || tpCount <= 0) {
    syncAllSheetsNow_();
    return;
  }

  var cfg = getDefaultSettings_();
  var shSetting = ss.getSheetByName(SHEET_SETTING);
  if (shSetting) {
    var setVals = shSetting.getDataRange().getValues();
    for (var s = 1; s < setVals.length; s++) {
      var sk = String(setVals[s][0] || '').trim();
      var sv = setVals[s][1];
      if (!sk) continue;
      if (sk === 'mapelIntegrasiAbsen' || sk === 'absenIntegratedSubjects') {
        cfg.absenIntegratedSubjects = normalizeAbsenSubjects_(sv);
      } else if (sv !== undefined && sv !== '') {
        cfg[sk] = (sk === 'kktp' || sk === 'hariEfektif' || sk === 'bobotPsas' || sk === 'bobotKehadiran' || sk === 'bobotPerilaku' || sk === 'bobotKerapihan') ? Number(sv) : String(sv);
      }
    }
  }
  var kktp = Number(cfg.kktp) || 75;
  var hariEfektif = Number(cfg.hariEfektif) || 112;
  var w = normalizeWeights_(cfg);
  var useAbsen = isSubjectAbsenIntegrated_(mKey, cfg);

  var absenById = {};
  var shAbsen = ss.getSheetByName(SHEET_ABSEN);
  if (shAbsen) {
    var abVals = shAbsen.getDataRange().getValues();
    for (var a = 1; a < abVals.length; a++) {
      var aid = String(abVals[a][0] || '').trim();
      if (!aid) continue;
      var totAbs = (Number(abVals[a][4]) || 0) + (Number(abVals[a][5]) || 0) + (Number(abVals[a][6]) || 0);
      var hadir = Math.max(0, hariEfektif - totAbs);
      var rawP = hariEfektif > 0 ? (hadir / hariEfektif) * 100 : 100;
      absenById[aid] = {
        rawPersen: rawP,
        persen: Number(rawP.toFixed(1)),
        perilaku: normalizeAttitude_(abVals[a][11] || 'Baik'),
        kerapihan: normalizeAttitude_(abVals[a][12] || 'Baik')
      };
    }
  }

  var shNilai = ss.getSheetByName(SHEET_NILAI);
  var nilaiRowById = {};
  if (shNilai) {
    var nVals = shNilai.getDataRange().getValues();
    for (var n = 1; n < nVals.length; n++) {
      var nid = String(nVals[n][0] || '').trim();
      if (nid) nilaiRowById[nid] = n + 1;
    }
  }

  var shKet = ss.getSheetByName(SHEET_KETERCAPAIAN);
  var ketRowByKey = {};
  var ketMaxTpCols = 0;
  if (shKet && shKet.getLastRow() >= 2) {
    var kHdr = shKet.getRange(1, 1, 1, shKet.getLastColumn()).getValues()[0];
    var jmlTIdx = kHdr.indexOf('Jumlah T');
    ketMaxTpCols = jmlTIdx > 6 ? (jmlTIdx - 6) : tpCount;
    var kVals = shKet.getDataRange().getValues();
    for (var kv = 1; kv < kVals.length; kv++) {
      var kid = String(kVals[kv][0] || '').trim();
      var kmk = String(kVals[kv][3] || '').trim();
      if (kid && kmk) ketRowByKey[kid + '::' + kmk] = kv + 1;
    }
  }

  for (var r = rowStart; r <= rowEnd; r++) {
    var rowVals = shMapel.getRange(r, 1, 1, lastCol).getValues()[0];
    var stId = String(rowVals[0] || '').trim();
    if (!stId) continue;

    var abInfo = absenById[stId] || {
      rawPersen: 100,
      persen: 100,
      perilaku: normalizeAttitude_(rowVals[rataCol + 3] || 'Baik'),
      kerapihan: normalizeAttitude_(rowVals[rataCol + 4] || 'Baik')
    };
    var prScore = getAttitudeScore_(abInfo.perilaku);
    var krScore = getAttitudeScore_(abInfo.kerapihan);

    var tpSum = 0;
    var ketFlags = [];
    var countT = 0;
    var countR = 0;
    var tpValid = true;
    for (var tc = 0; tc < tpCount; tc++) {
      var tv = Number(rowVals[5 + tc]) || 0;
      tpSum += tv;
      if (tv < 0 || tv > 100) tpValid = false;
      if (tv >= kktp) { ketFlags.push('T'); countT++; } else { ketFlags.push('R'); countR++; }
    }
    var rawRataTp = tpSum / tpCount;
    var rataTpVal = Number(rawRataTp.toFixed(1));
    var psasVal = Number(rowVals[psasCol - 1]) || 0;
    var finalScore = calcSubjectFinalScore_(rawRataTp, psasVal, abInfo.rawPersen, prScore, krScore, w, useAbsen);
    var finalPred = getPredikatLabel_(finalScore, kktp);

    shMapel.getRange(r, rataCol).setValue(rataTpVal);
    if (integrasiCol > 0) {
      shMapel.getRange(r, integrasiCol, 1, 2).setValues([[
        useAbsen ? ('Ya (Hadir ' + w.bobotKehadiran + '% + Sikap ' + (w.bobotPerilaku + w.bobotKerapihan) + '%)') : 'Tidak (0%)',
        abInfo.persen
      ]]);
    }
    var tailRow = [finalScore, finalPred];
    for (var kf = 0; kf < ketFlags.length; kf++) tailRow.push(ketFlags[kf]);
    tailRow.push(countT, countR);
    shMapel.getRange(r, akhirCol, 1, tailRow.length).setValues([tailRow]);

    var nRow = nilaiRowById[stId];
    if (shNilai && nRow) {
      shNilai.getRange(nRow, 6 + subjIdx).setValue(finalScore);
      var subGrades = shNilai.getRange(nRow, 6, 1, 10).getValues()[0];
      var sumGrades = 0;
      for (var sg = 0; sg < subGrades.length; sg++) sumGrades += Number(subGrades[sg]) || 0;
      var avgGrades = Number((sumGrades / 10).toFixed(2));
      shNilai.getRange(nRow, 16, 1, 3).setValues([[sumGrades, avgGrades, getPredikatLabel_(avgGrades, kktp)]]);
    }

    var kRowNum = ketRowByKey[stId + '::' + mKey];
    if (shKet && kRowNum) {
      var kUpdate = [finalScore];
      for (var kc = 0; kc < ketMaxTpCols; kc++) {
        kUpdate.push(kc < ketFlags.length ? ketFlags[kc] : '');
      }
      kUpdate.push(countT, countR, (tpValid && finalScore >= 0 && finalScore <= 100) ? 'Valid' : 'Cek Nilai');
      shKet.getRange(kRowNum, 6, 1, kUpdate.length).setValues([kUpdate]);
    }
  }
}

function applyDirectDataNilaiEdit_(shNilai, rowStart, rowEnd, colStart, colEnd) {
  var ss = shNilai.getParent();
  var shSetting = ss.getSheetByName(SHEET_SETTING);
  var cfg = getDefaultSettings_();
  if (shSetting) {
    var setVals = shSetting.getDataRange().getValues();
    for (var i = 1; i < setVals.length; i++) {
      var k = String(setVals[i][0] || '').trim();
      var rawV = setVals[i][1];
      if (!k) continue;
      if (k === 'mapelIntegrasiAbsen' || k === 'absenIntegratedSubjects') {
        cfg.absenIntegratedSubjects = normalizeAbsenSubjects_(rawV);
      } else {
        var v = Number(rawV);
        if (!isNaN(v)) cfg[k] = v;
      }
    }
  }
  var hariEfektif = (cfg.hariEfektif && cfg.hariEfektif > 0) ? cfg.hariEfektif : 112;
  var w = normalizeWeights_(cfg);

  var shAbsen = ss.getSheetByName(SHEET_ABSEN);
  var absenRateById = {};
  var attitudeById = {};
  if (shAbsen) {
    var abVals = shAbsen.getDataRange().getValues();
    for (var a = 1; a < abVals.length; a++) {
      var aid = String(abVals[a][0] || '').trim();
      if (!aid) continue;
      var totAbs = (Number(abVals[a][4]) || 0) + (Number(abVals[a][5]) || 0) + (Number(abVals[a][6]) || 0);
      var hadir = Math.max(0, hariEfektif - totAbs);
      absenRateById[aid] = hariEfektif > 0 ? (hadir / hariEfektif) * 100 : 100;
      attitudeById[aid] = {
        pr: getAttitudeScore_(abVals[a][11] || 'Baik'),
        kr: getAttitudeScore_(abVals[a][12] || 'Baik')
      };
    }
  }

  var shPsas = ss.getSheetByName(SHEET_NILAI_PSAS);
  var psasRowById = {};
  if (shPsas) {
    var psVals = shPsas.getDataRange().getValues();
    for (var p = 1; p < psVals.length; p++) {
      var pid = String(psVals[p][0] || '').trim();
      if (pid) psasRowById[pid] = p + 1;
    }
  }

  var subSheetMeta = {};
  for (var sj = 0; sj < SUBJECT_KEYS.length; sj++) {
    var mk = SUBJECT_KEYS[sj];
    var shSub = ss.getSheetByName(SUBJECT_TP_SHEETS[mk]);
    if (!shSub || shSub.getLastRow() < 2) continue;
    var hdrs = shSub.getRange(1, 1, 1, shSub.getLastColumn()).getValues()[0];
    var rataIdx = -1, psasIdx = -1;
    for (var hc = 0; hc < hdrs.length; hc++) {
      var hStr = String(hdrs[hc] || '').trim();
      if (hStr === 'Rata TP' && rataIdx === -1) rataIdx = hc;
      if (hStr === 'PSAS') psasIdx = hc + 1;
    }
    var tpCount = rataIdx > 5 ? (rataIdx - 5) : 3;
    var rowById = {};
    var subVals = shSub.getDataRange().getValues();
    for (var sr = 1; sr < subVals.length; sr++) {
      var sid = String(subVals[sr][0] || '').trim();
      if (sid) rowById[sid] = sr + 1;
    }
    subSheetMeta[mk] = { sheet: shSub, tpCount: tpCount, psasCol: psasIdx, rowById: rowById };
  }

  for (var r = rowStart; r <= rowEnd; r++) {
    var stId = String(shNilai.getRange(r, 1).getValue() || '').trim();
    if (!stId) continue;
    var attPct = absenRateById[stId] !== undefined ? absenRateById[stId] : 100;
    var attScores = attitudeById[stId] || {
      pr: getAttitudeScore_(shNilai.getRange(r, 23).getValue() || 'Baik'),
      kr: getAttitudeScore_(shNilai.getRange(r, 24).getValue() || 'Baik')
    };

    for (var c = colStart; c <= colEnd; c++) {
      var subjIdx = c - 6;
      var mKey = SUBJECT_KEYS[subjIdx];
      if (!mKey) continue;
      var useAbsen = isSubjectAbsenIntegrated_(mKey, cfg);
      var effHadirW = useAbsen ? w.bobotKehadiran : 0;
      var effPrW = useAbsen ? w.bobotPerilaku : 0;
      var effKrW = useAbsen ? w.bobotKerapihan : 0;
      var effTpW = useAbsen ? w.bobotTp : (w.bobotTp + w.bobotKehadiran + w.bobotPerilaku + w.bobotKerapihan);
      var targetVal = Math.max(0, Math.min(100, Number(shNilai.getRange(r, c).getValue()) || 0));
      var compScore = targetVal === 0
        ? 0
        : ((effTpW + w.bobotPsas) > 0
            ? Math.max(0, Math.min(100, Math.round((targetVal * 100 - attPct * effHadirW - attScores.pr * effPrW - attScores.kr * effKrW) / (effTpW + w.bobotPsas))))
            : targetVal);
      var psasComp = compScore;
      if (targetVal > 0 && w.bobotPsas > 0 && calcSubjectFinalScore_(compScore, psasComp, attPct, attScores.pr, attScores.kr, w, useAbsen) !== targetVal) {
        for (var delta = -3; delta <= 3; delta++) {
          var candPsas = Math.max(0, Math.min(100, compScore + delta));
          if (calcSubjectFinalScore_(compScore, candPsas, attPct, attScores.pr, attScores.kr, w, useAbsen) === targetVal) {
            psasComp = candPsas;
            break;
          }
        }
      }

      if (shPsas && psasRowById[stId]) {
        shPsas.getRange(psasRowById[stId], 5 + subjIdx).setValue(psasComp);
      }
      var meta = subSheetMeta[mKey];
      if (meta && meta.rowById[stId]) {
        var tr = meta.rowById[stId];
        for (var tc = 0; tc < meta.tpCount; tc++) {
          meta.sheet.getRange(tr, 6 + tc).setValue(compScore);
        }
        if (meta.psasCol > 0) meta.sheet.getRange(tr, meta.psasCol).setValue(psasComp);
      }
    }
  }
}

function normalizeAttitude_(val) {
  var s = String(val || '').trim().toLowerCase();
  if (s === 'sangat baik' || s === 'sb' || s === 'a') return 'Sangat Baik';
  if (s === 'cukup' || s === 'c') return 'Cukup';
  if (s === 'perlu bimbingan' || s === 'pb' || s === 'kurang' || s === 'd') return 'Perlu Bimbingan';
  return 'Baik';
}

function getAttitudeScore_(val) {
  var norm = normalizeAttitude_(val);
  if (norm === 'Sangat Baik') return 95;
  if (norm === 'Baik') return 85;
  if (norm === 'Cukup') return 75;
  return 60;
}

function normalizeAbsenSubjects_(raw) {
  if (raw === undefined || raw === null) return SUBJECT_KEYS.slice();
  if (Object.prototype.toString.call(raw) === '[object Array]') {
    return raw.filter(function(k) { return SUBJECT_KEYS.indexOf(k) !== -1; });
  }
  var s = String(raw).trim();
  if (!s || s.toLowerCase() === 'semua' || s.toLowerCase() === 'all') return SUBJECT_KEYS.slice();
  if (s.toLowerCase() === 'none' || s.toLowerCase() === 'tidak ada' || s === '-') return [];
  var parts = s.split(',');
  var out = [];
  for (var i = 0; i < parts.length; i++) {
    var k = parts[i].trim();
    if (SUBJECT_KEYS.indexOf(k) !== -1 && out.indexOf(k) === -1) out.push(k);
  }
  return out;
}

function isSubjectAbsenIntegrated_(mKey, settings) {
  var list = normalizeAbsenSubjects_(
    settings && settings.absenIntegratedSubjects !== undefined
      ? settings.absenIntegratedSubjects
      : (settings ? settings.mapelIntegrasiAbsen : undefined)
  );
  return list.indexOf(mKey) !== -1;
}

function calcSubjectFinalScore_(avgTp, psasVal, attRate, prScore, krScore, w, useAbsen) {
  var safeAvgTp = Math.max(0, Number(avgTp) || 0);
  var safePsas = Math.max(0, Number(psasVal) || 0);
  if (safeAvgTp <= 0 && safePsas <= 0) return 0;
  var effHadir = useAbsen ? w.bobotKehadiran : 0;
  var effPr = useAbsen ? w.bobotPerilaku : 0;
  var effKr = useAbsen ? w.bobotKerapihan : 0;
  var effTp = useAbsen ? w.bobotTp : (w.bobotTp + w.bobotKehadiran + w.bobotPerilaku + w.bobotKerapihan);
  return Math.round((safeAvgTp * effTp + safePsas * w.bobotPsas + attRate * effHadir + prScore * effPr + krScore * effKr) / 100);
}

function normalizeWeights_(settings) {
  var s = settings || {};
  var pRaw = Number(s.bobotPsas);
  var kRaw = Number(s.bobotKehadiran);
  var prRaw = Number(s.bobotPerilaku);
  var krRaw = Number(s.bobotKerapihan);
  var bobotPsas = Math.max(0, Math.min(100, (s.bobotPsas !== undefined && s.bobotPsas !== '' && !isNaN(pRaw)) ? pRaw : 30));
  var bobotKehadiran = Math.max(0, Math.min(100 - bobotPsas, (s.bobotKehadiran !== undefined && s.bobotKehadiran !== '' && !isNaN(kRaw)) ? kRaw : 10));
  var bobotPerilaku = Math.max(0, Math.min(100 - bobotPsas - bobotKehadiran, (s.bobotPerilaku !== undefined && s.bobotPerilaku !== '' && !isNaN(prRaw)) ? prRaw : 10));
  var bobotKerapihan = Math.max(0, Math.min(100 - bobotPsas - bobotKehadiran - bobotPerilaku, (s.bobotKerapihan !== undefined && s.bobotKerapihan !== '' && !isNaN(krRaw)) ? krRaw : 10));
  var bobotTp = Math.max(0, 100 - bobotPsas - bobotKehadiran - bobotPerilaku - bobotKerapihan);
  return {
    bobotTp: bobotTp,
    bobotPsas: bobotPsas,
    bobotKehadiran: bobotKehadiran,
    bobotPerilaku: bobotPerilaku,
    bobotKerapihan: bobotKerapihan
  };
}

function styleHeaderRow_(sheet, colCount) {
  var headerRange = sheet.getRange(1, 1, 1, colCount);
  headerRange.setBackground('#0F766E').setFontColor('#FFFFFF').setFontWeight('bold').setVerticalAlignment('middle');
  sheet.setFrozenRows(1);
}

function getPredikatLabel_(score, kktp) {
  if (score >= 90) return 'A (Sangat Baik)';
  if (score >= 80) return 'B (Baik)';
  if (score >= kktp) return 'C (Cukup)';
  return 'D (Perlu Bimbingan)';
}
`;

export const INDEX_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>RaporKu SD — Daftar Nilai TP, PSAS, Absensi &amp; Rapor</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700&display=swap" rel="stylesheet" />
  <script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"></script>
  <style>
    :root {
      --bg: #f8fafc;
      --surface: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --muted: #64748b;
      --accent: #0f766e;
      --accent-hover: #115e59;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: 'DM Sans', system-ui, sans-serif;
      background: var(--bg);
      color: var(--text);
      font-size: 14px;
      line-height: 1.5;
    }
    h1, h2, h3, h4 { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; margin: 0; }
    .mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }
    .topbar {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      padding: 0 24px;
      height: 62px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
      position: sticky;
      top: 0;
      z-index: 30;
    }
    .brand { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 18px; font-weight: 700; white-space: nowrap; }
    .nav-tabs { display: flex; align-items: center; gap: 24px; }
    .nav-tab {
      background: none; border: none; border-bottom: 2px solid transparent;
      padding: 19px 2px; font-size: 14px; font-weight: 500; color: var(--muted);
      cursor: pointer; white-space: nowrap; font-family: inherit;
    }
    .nav-tab:hover { color: var(--text); }
    .nav-tab.active { color: var(--accent); border-bottom-color: var(--accent); font-weight: 600; }
    .actions-right { display: flex; align-items: center; gap: 10px; white-space: nowrap; }
    .sync-pill {
      display: inline-flex; align-items: center; gap: 6px; padding: 6px 10px;
      border-radius: 7px; font-size: 12px; font-weight: 600;
      border: 1px solid #cbd5e1; background: #f8fafc; color: #475569;
    }
    .sync-pill.sync-saved { background: #ecfdf5; border-color: #a7f3d0; color: #047857; }
    .sync-pill.sync-pending { background: #fffbeb; border-color: #fde68a; color: #92400e; }
    .sync-pill.sync-saving { background: #f0fdfa; border-color: #99f6e4; color: #0f766e; }
    .sync-pill.sync-error { background: #fef2f2; border-color: #fecaca; color: #b91c1c; }
    .btn {
      display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px;
      border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer;
      border: 1px solid var(--border); background: var(--surface); color: var(--text);
      font-family: inherit; white-space: nowrap;
    }
    .btn:hover { background: #f1f5f9; }
    .btn-primary { background: var(--accent); border-color: var(--accent); color: #fff; }
    .btn-primary:hover { background: var(--accent-hover); }
    .btn-danger { color: #dc2626; border-color: #fecaca; background: #fff; }
    .btn-danger:hover { background: #fef2f2; }
    .seg-wrap { display: inline-flex; gap: 4px; padding: 4px; background: #f1f5f9; border-radius: 8px; }
    .seg-btn {
      border: none; background: transparent; padding: 6px 12px; border-radius: 6px;
      font-size: 12px; font-weight: 600; color: #475569; cursor: pointer; font-family: inherit;
    }
    .seg-btn.active { background: var(--accent); color: #fff; }
    .sub-pill {
      padding: 6px 12px; border-radius: 7px; border: 1px solid var(--border);
      background: #fff; color: #334155; font-size: 12px; font-weight: 500; cursor: pointer; font-family: inherit;
    }
    .sub-pill.active { background: var(--accent); border-color: var(--accent); color: #fff; font-weight: 600; }
    .container { max-width: 1400px; margin: 0 auto; padding: 24px; }
    .meta-bar {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 16px; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid var(--border);
    }
    .meta-info { font-size: 13px; color: var(--muted); }
    .meta-info strong { color: var(--text); }
    .card { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
      margin-bottom: 18px;
    }
    @media (max-width: 900px) {
      .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    .kpi-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px 18px;
    }
    .kpi-title { font-size: 12px; font-weight: 500; color: var(--muted); }
    .kpi-val { font-size: 24px; font-weight: 700; margin-top: 4px; line-height: 1.2; }
    .kpi-sub { font-size: 12px; color: var(--muted); margin-top: 3px; }
    .toolbar {
      padding: 14px 16px; display: flex; flex-wrap: wrap; align-items: center;
      justify-content: space-between; gap: 12px; border-bottom: 1px solid var(--border);
    }
    .tp-box { padding: 14px 16px; background: #f8fafc; border-bottom: 1px solid var(--border); }
    .tp-row { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
    .tp-code {
      width: 58px; text-align: center; padding: 6px 4px; background: #fff; border: 1px solid var(--border);
      border-radius: 6px; font-size: 12px; font-weight: 700; color: var(--accent);
    }
    .input {
      padding: 8px 12px; border: 1px solid var(--border); border-radius: 8px;
      font-size: 13px; font-family: inherit; color: var(--text); background: #fff;
    }
    .input:focus { outline: 2px solid #99f6e4; border-color: var(--accent); }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { padding: 8px 10px; border-bottom: 1px solid var(--border); text-align: left; }
    th { background: #f8fafc; font-weight: 600; color: #334155; white-space: nowrap; }
    th.num, td.num { text-align: center; }
    tr:hover td { background: #f8fafc; }
    .score-input {
      width: 56px; padding: 5px 4px; text-align: center; border: 1px solid transparent;
      border-radius: 6px; background: #f8fafc; font-family: 'JetBrains Mono', monospace;
      font-size: 13px; font-weight: 500;
    }
    .score-input:hover { border-color: #cbd5e1; }
    .score-input:focus { outline: none; background: #fff; border-color: var(--accent); }
    .psas-input { border-color: #99f6e4; background: #f0fdfa; }
    .score-low { color: #dc2626; background: #fef2f2; border-color: #fecaca; font-weight: 600; }
    .badge-t {
      display: inline-flex; align-items: center; justify-content: center;
      width: 26px; height: 22px; border-radius: 5px; font-weight: 700; font-size: 12px;
      background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0;
    }
    .badge-r {
      display: inline-flex; align-items: center; justify-content: center;
      width: 26px; height: 22px; border-radius: 5px; font-weight: 700; font-size: 12px;
      background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca;
    }
    .badge-valid {
      display: inline-block; padding: 2px 8px; border-radius: 5px; font-size: 11px; font-weight: 600;
      background: #ecfdf5; color: #047857;
    }
    .thead-erapor th {
      background: #1e293b; color: #ffffff; border: 1px solid #334155; text-align: center; font-size: 12px;
    }
    .thead-erapor tr:nth-child(2) th { background: #334155; }
    .rapor-sheet {
      background: #fff; border: 1px solid var(--border); border-radius: 8px;
      max-width: 820px; margin: 0 auto 28px auto; padding: 36px 42px; color: #000;
    }
    .rapor-header { text-align: center; border-bottom: 3px double #0f172a; padding-bottom: 12px; margin-bottom: 18px; }
    .rapor-header h2 { font-size: 18px; text-transform: uppercase; }
    .rapor-meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 24px; font-size: 12.5px; margin-bottom: 18px; }
    .rapor-meta-row { display: grid; grid-template-columns: 120px 10px 1fr; }
    .rapor-table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 16px; }
    .rapor-table th, .rapor-table td { border: 1px solid #334155; padding: 6px 8px; vertical-align: top; }
    .rapor-table th { background: #f1f5f9; color: #0f172a; text-align: center; }
    .sign-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 28px; font-size: 12.5px; text-align: center; }
    .sign-space { height: 64px; }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 14px; padding: 16px; }
    .field label { display: block; font-size: 12px; font-weight: 600; color: #475569; margin-bottom: 4px; }
    .field input, .field select { width: 100%; padding: 8px 10px; border: 1px solid var(--border); border-radius: 8px; font-family: inherit; font-size: 13px; }
    .modal-backdrop {
      position: fixed; inset: 0; background: rgba(15, 23, 42, 0.45);
      display: none; align-items: center; justify-content: center; z-index: 50; padding: 16px;
    }
    .modal-backdrop.open { display: flex; }
    .modal-box { background: #fff; border-radius: 10px; width: 100%; max-width: 520px; border: 1px solid var(--border); overflow: hidden; max-height: 90vh; display: flex; flex-direction: column; }
    .modal-box.wide { max-width: 680px; }
    .modal-body { padding: 16px; overflow-y: auto; }
    .dropzone {
      border: 2px dashed #cbd5e1; border-radius: 10px; padding: 20px; text-align: center;
      cursor: pointer; background: #f8fafc; display: block;
    }
    .dropzone:hover { border-color: var(--accent); }
    .radio-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 12px; }
    .radio-card {
      display: flex; gap: 8px; align-items: flex-start; padding: 10px 12px;
      border: 1px solid var(--border); border-radius: 8px; cursor: pointer; font-size: 12px;
    }
    .toast {
      position: fixed; right: 20px; bottom: 20px; background: #0f172a; color: #fff;
      padding: 10px 16px; border-radius: 8px; font-size: 13px; display: none; z-index: 60;
    }
    .toast.show { display: block; }
    @media print {
      @page { size: A4 portrait; margin: 12mm 14mm; }
      body { background: #fff !important; }
      .no-print { display: none !important; }
      .container { padding: 0 !important; max-width: none !important; }
      .rapor-sheet { border: none !important; padding: 0 !important; margin: 0 !important; max-width: none !important; break-after: page; page-break-after: always; }
      .rapor-sheet:last-child { break-after: auto; page-break-after: auto; }
    }
  </style>
</head>
<body>
  <header class="topbar no-print">
    <div class="brand">RaporKu SD</div>
    <nav class="nav-tabs">
      <button class="nav-tab active" onclick="switchTab('nilai', this)">Daftar Nilai</button>
      <button class="nav-tab" onclick="switchTab('absensi', this)">Absensi &amp; Sikap</button>
      <button class="nav-tab" onclick="switchTab('rapor', this)">Cetak Rapor</button>
      <button class="nav-tab" onclick="switchTab('pengaturan', this)">Identitas Sekolah</button>
    </nav>
    <div class="actions-right">
      <span id="syncStatus" class="sync-pill sync-saved">Tersinkron</span>
      <button class="btn" id="btnReload" onclick="reloadFromSheet()">Muat Ulang dari Sheet</button>
      <button class="btn" onclick="exportExcel()">Ekspor Excel</button>
      <button class="btn btn-primary" id="btnSave" onclick="saveToSheet()">Simpan ke Sheet</button>
    </div>
  </header>

  <main class="container">
    <div class="meta-bar no-print">
      <div>
        <h1 id="headerSchool" style="font-size:20px; font-weight:700;">Memuat data...</h1>
        <div class="meta-info" id="headerMeta">-</div>
      </div>
      <div style="display:flex; flex-wrap:wrap; align-items:center; gap:10px;">
        <label style="font-size:12px; color:var(--muted); display:flex; align-items:center; gap:6px;">
          <span>Semester:</span>
          <select id="quickSemester" class="input" style="padding:5px 8px; font-size:12px; font-weight:600;" onchange="updateSetting('semester', this.value, 'text')">
            <option value="1 (Ganjil)">1 (Ganjil)</option>
            <option value="2 (Genap)">2 (Genap)</option>
          </select>
        </label>
        <label style="font-size:12px; color:var(--muted); display:flex; align-items:center; gap:6px;">
          <span>Tahun Pelajaran:</span>
          <select id="quickTahunAjaran" class="input mono" style="padding:5px 8px; font-size:12px; font-weight:600;" onchange="updateSetting('tahunAjaran', this.value, 'text')">
            <option value="2024/2025">2024/2025</option>
            <option value="2025/2026">2025/2026</option>
            <option value="2026/2027">2026/2027</option>
            <option value="2027/2028">2027/2028</option>
            <option value="2028/2029">2028/2029</option>
          </select>
        </label>
        <div class="meta-info" id="summaryMeta">-</div>
        <div class="meta-info" id="activeUserBadge" style="display:none;">-</div>
      </div>
    </div>

    <section id="tab-nilai">
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-title">Jumlah Peserta Didik</div>
          <div class="kpi-val mono" id="kpiStudentCount">0</div>
          <div class="kpi-sub" id="kpiStudentSub">10 mapel · TP + PSAS</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title" id="kpiAvgLabel">Rata-rata Nilai</div>
          <div class="kpi-val mono" style="color:#0f766e;" id="kpiAvgValue">0.0</div>
          <div class="kpi-sub" id="kpiAvgSub">TP 60% + PSAS 40%</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Batas Ketuntasan (KKTP)</div>
          <div class="kpi-val mono" id="kpiKktpValue">75</div>
          <div class="kpi-sub" id="kpiKktpSub">Bobot: 60% TP · 40% PSAS</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Perlu Pendampingan</div>
          <div class="kpi-val mono" style="color:#b45309;" id="kpiRemedialValue">0</div>
          <div class="kpi-sub" id="kpiRemedialSub">Siswa memiliki nilai &lt; KKTP</div>
        </div>
      </div>

      <div class="card">
        <div class="toolbar">
          <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
            <div class="seg-wrap">
              <button class="seg-btn active" id="btnModeTp" onclick="setNilaiMode('per-tp')">Input TP &amp; PSAS</button>
              <button class="seg-btn" id="btnModeStatus" onclick="setNilaiMode('ketercapaian')">Ketercapaian TP (T/R)</button>
              <button class="seg-btn" id="btnModeRekap" onclick="setNilaiMode('rekap')">Rekap 10 Mapel</button>
            </div>
            <input type="text" class="input" id="searchInput" placeholder="Cari nama atau NIS..." oninput="renderAll()" style="width:200px;" />
            <span class="meta-info">KKTP: <strong id="kktpBadge">75</strong></span>
          </div>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <button class="btn" onclick="openImportModal()" style="color:#0f766e; border-color:#99f6e4; background:#f0fdfa;">Import Siswa</button>
            <button class="btn btn-primary" onclick="openAddModal()">+ Tambah Siswa</button>
          </div>
        </div>

        <div id="perTpControls">
          <div class="toolbar" style="background:#f8fafc; gap:8px;">
            <div id="subjectButtons" style="display:flex; flex-wrap:wrap; gap:6px;"></div>
            <div id="perTpActions" style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <div style="display:inline-flex; flex-wrap:wrap; align-items:center; gap:6px; background:#fff; border:1px solid var(--border); border-radius:8px; padding:4px 10px; font-size:12px; color:#475569;">
                <label>PSAS: <input type="number" id="bobotPsasInput" min="0" max="100" value="30" onchange="updateWeight('bobotPsas', this.value)" style="width:44px; padding:3px; text-align:center; border:1px solid #cbd5e1; border-radius:5px; font-weight:700; color:#0f766e;" class="mono" />%</label>
                <span style="color:#cbd5e1;">|</span>
                <label>Hadir: <input type="number" id="bobotKehadiranInput" min="0" max="100" value="10" onchange="updateWeight('bobotKehadiran', this.value)" style="width:44px; padding:3px; text-align:center; border:1px solid #cbd5e1; border-radius:5px; font-weight:700; color:#0f766e;" class="mono" />%</label>
                <span style="color:#cbd5e1;">|</span>
                <label>Perilaku: <input type="number" id="bobotPerilakuInput" min="0" max="100" value="10" onchange="updateWeight('bobotPerilaku', this.value)" style="width:44px; padding:3px; text-align:center; border:1px solid #cbd5e1; border-radius:5px; font-weight:700; color:#0f766e;" class="mono" />%</label>
                <span style="color:#cbd5e1;">|</span>
                <label>Kerapihan: <input type="number" id="bobotKerapihanInput" min="0" max="100" value="10" onchange="updateWeight('bobotKerapihan', this.value)" style="width:44px; padding:3px; text-align:center; border:1px solid #cbd5e1; border-radius:5px; font-weight:700; color:#0f766e;" class="mono" />%</label>
                <span style="color:#cbd5e1;">|</span>
                <span>TP: <strong id="bobotTpLabel" class="mono">40%</strong></span>
              </div>
              <button class="btn" onclick="addTp()">+ Tambah TP</button>
            </div>
            <div id="ketercapaianActions" style="display:none; align-items:center; gap:8px; flex-wrap:wrap;">
              <span style="background:#fff; border:1px solid var(--border); border-radius:8px; padding:5px 10px; font-size:12px; color:#475569;">
                <strong style="color:#047857;">T</strong> = Lulus (&ge; KKTP) &nbsp;|&nbsp; <strong style="color:#b91c1c;">R</strong> = Tidak Lulus (&lt; KKTP)
              </span>
              <button class="btn btn-primary" onclick="exportERaporExcel()">Unduh Format e-Rapor (.xlsx)</button>
            </div>
          </div>
          <div class="tp-box" id="tpDescList"></div>
        </div>

        <div class="table-wrap">
          <table>
            <thead id="nilaiHead"></thead>
            <tbody id="nilaiBody"></tbody>
            <tfoot id="nilaiFoot"></tfoot>
          </table>
        </div>
      </div>
    </section>

    <section id="tab-absensi" style="display:none;">
      <div class="card">
        <div class="toolbar">
          <div>
            <strong>Rekap Kehadiran, Perilaku &amp; Kerapihan Siswa</strong>
            <span class="meta-info" style="margin-left:10px;">Total Hari Efektif: <strong id="hariEfektifLabel">112</strong> hari</span>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <label style="font-size:12px; color:#475569;">Ubah Hari Efektif:</label>
            <input type="number" class="input mono" id="hariEfektifQuick" style="width:80px;" min="1" max="365" onchange="updateHariEfektif(this.value)" />
          </div>
        </div>
        <div style="padding:10px 16px; background:#f0fdfa; border-bottom:1px solid #ccfbf1; font-size:12px; color:#115e59;">
          <strong>Konversi Nilai Sikap ke Nilai Akhir Rapor:</strong> Sangat Baik = 95 · Baik = 85 · Cukup = 75 · Perlu Bimbingan = 60
        </div>
        <div id="absenSubjectsCard" style="padding:12px 16px; background:#f8fafc; border-bottom:1px solid var(--border);">
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;">
            <div>
              <strong style="font-size:13px; color:#0f172a;">Mata Pelajaran yang Terintegrasi dengan Kehadiran (Absen) &amp; Sikap</strong>
              <span id="absenSubjectsCount" style="margin-left:8px; font-size:11.5px; font-weight:600; color:#0f766e; background:#f0fdfa; border:1px solid #99f6e4; padding:2px 8px; border-radius:6px;"></span>
              <div style="font-size:11.5px; color:#475569; margin-top:2px;">
                Mapel yang tidak dicentang tidak menghitung bobot kehadiran, perilaku, maupun kerapihan (dialihkan ke TP sehingga nilai akhir murni dari TP + PSAS).
              </div>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:6px;">
              <button type="button" class="btn" style="padding:5px 10px; font-size:11.5px;" onclick="setAbsenSubjects(ALL_SUBJECT_KEYS)">Semua 10 Mapel</button>
              <button type="button" class="btn" style="padding:5px 10px; font-size:11.5px;" onclick="setAbsenSubjects([\\'agama\\',\\'pkn\\',\\'bindo\\',\\'matematika\\',\\'ipas\\',\\'seni\\',\\'pjok\\',\\'binggris\\'])">Hanya Intrakurikuler (8)</button>
              <button type="button" class="btn" style="padding:5px 10px; font-size:11.5px;" onclick="setAbsenSubjects([])">Nonaktifkan Semua</button>
            </div>
          </div>
          <div id="absenSubjectsGrid" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(175px, 1fr)); gap:8px; margin-top:10px;"></div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>No</th><th>NIS</th><th>Nama Siswa</th><th class="num">L/P</th>
                <th class="num">Sakit (S)</th><th class="num">Izin (I)</th><th class="num">Tanpa Keterangan (A)</th>
                <th class="num">Total Hadir</th><th class="num">Kehadiran (%)</th>
                <th>Perilaku</th><th>Kerapihan</th>
              </tr>
            </thead>
            <tbody id="absensiBody"></tbody>
          </table>
        </div>
      </div>
    </section>

    <section id="tab-rapor" style="display:none;">
      <div class="card no-print" style="margin-bottom:20px;">
        <div class="toolbar">
          <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
            <label style="font-weight:600; font-size:13px;">Pilih Siswa:</label>
            <select class="input" id="raporStudentSelect" onchange="renderRapor()" style="min-width:240px;"></select>
            <label style="display:inline-flex; align-items:center; gap:6px; font-size:13px; cursor:pointer;">
              <input type="checkbox" id="showTpRaporCheckbox" checked onchange="renderRapor()" /> Tampilkan Rincian TP &amp; PSAS
            </label>
            <label style="display:inline-flex; align-items:center; gap:6px; font-size:13px; cursor:pointer;">
              <input type="checkbox" id="printAllCheckbox" onchange="renderRapor()" /> Cetak Semua Siswa
            </label>
          </div>
          <button class="btn btn-primary" onclick="window.print()">Cetak / Simpan PDF Rapor</button>
        </div>
      </div>
      <div id="raporContainer"></div>
    </section>

    <section id="tab-pengaturan" style="display:none;">
      <div class="card">
        <div class="toolbar">
          <strong>Identitas Sekolah, Kelas &amp; Penandatangan Rapor</strong>
          <button class="btn btn-primary" onclick="saveToSheet()">Simpan Pengaturan ke Sheet</button>
        </div>
        <div class="form-grid" id="settingsForm"></div>
      </div>
    </section>
  </main>

  <div class="modal-backdrop no-print" id="addModal">
    <div class="modal-box">
      <div class="toolbar">
        <strong>Tambah Siswa Baru</strong>
        <button class="btn" onclick="closeAddModal()">Tutup</button>
      </div>
      <div class="form-grid" style="grid-template-columns:1fr 1fr;">
        <div class="field" style="grid-column:1 / -1;">
          <label>Nama Lengkap Siswa</label>
          <input type="text" id="newNama" placeholder="Contoh: Muhammad Rizky Pratama" />
        </div>
        <div class="field"><label>NIS</label><input type="text" id="newNis" placeholder="242501009" /></div>
        <div class="field"><label>NISN</label><input type="text" id="newNisn" placeholder="0154829109" /></div>
        <div class="field">
          <label>Jenis Kelamin</label>
          <select id="newJk"><option value="L">Laki-laki (L)</option><option value="P">Perempuan (P)</option></select>
        </div>
        <div class="field"><label>Ekstrakurikuler</label><input type="text" id="newEkskul" value="Pramuka" /></div>
        <div class="field">
          <label>Perilaku Awal</label>
          <select id="newPerilaku">
            <option value="Perlu Bimbingan">Perlu Bimbingan</option>
            <option value="Cukup">Cukup</option>
            <option value="Baik" selected>Baik</option>
            <option value="Sangat Baik">Sangat Baik</option>
          </select>
        </div>
        <div class="field">
          <label>Kerapihan Awal</label>
          <select id="newKerapihan">
            <option value="Perlu Bimbingan">Perlu Bimbingan</option>
            <option value="Cukup">Cukup</option>
            <option value="Baik" selected>Baik</option>
            <option value="Sangat Baik">Sangat Baik</option>
          </select>
        </div>
      </div>
      <div class="toolbar" style="justify-content:flex-end; border-top:1px solid var(--border); border-bottom:none;">
        <button class="btn" onclick="closeAddModal()">Batal</button>
        <button class="btn btn-primary" onclick="confirmAddStudent()">Tambahkan Siswa</button>
      </div>
    </div>
  </div>

  <div class="modal-backdrop no-print" id="importModal">
    <div class="modal-box wide">
      <div class="toolbar">
        <div>
          <strong>Import Daftar Siswa</strong>
          <div style="font-size:12px; color:#64748b;">Upload file Excel/CSV atau tempel langsung dari Excel &amp; Google Sheets</div>
        </div>
        <button class="btn" onclick="closeImportModal()">Tutup</button>
      </div>
      <div class="modal-body">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:12px;">
          <div class="seg-wrap">
            <button class="seg-btn active" id="btnImportFile" onclick="switchImportSource('file')">Upload Excel / CSV</button>
            <button class="seg-btn" id="btnImportPaste" onclick="switchImportSource('paste')">Tempel dari Excel / Sheets</button>
          </div>
          <button class="btn" onclick="downloadImportTemplate()" style="color:#0f766e; border-color:#99f6e4; background:#f0fdfa;">Unduh Template Excel</button>
        </div>

        <div id="importFileBox">
          <label class="dropzone">
            <input type="file" id="importFileInput" accept=".xlsx,.xls,.csv" style="display:none;" onchange="handleImportFile(this)" />
            <div style="font-weight:600; color:#0f172a;" id="importFileLabel">Klik untuk memilih file .xlsx, .xls, atau .csv</div>
            <div style="font-size:12px; color:#64748b; margin-top:4px;">Kolom yang didukung: NIS, NISN, Nama Siswa, L/P, Ekstrakurikuler</div>
          </label>
        </div>

        <div id="importPasteBox" style="display:none;">
          <label style="display:block; font-size:12px; font-weight:600; color:#334155; margin-bottom:6px;">
            Tempel daftar siswa (dari Excel/Sheets, atau 1 nama per baris):
          </label>
          <textarea id="importPasteText" rows="5" class="input mono" style="width:100%; font-size:12px;" placeholder="NIS&#9;NISN&#9;Nama Siswa&#9;L/P&#9;Ekstrakurikuler" oninput="handleImportPaste(this.value)"></textarea>
        </div>

        <div class="radio-grid">
          <label class="radio-card">
            <input type="radio" name="gasImportMode" value="append" checked />
            <div>
              <strong>Tambahkan ke daftar saat ini</strong>
              <div style="color:#64748b; margin-top:2px;">Siswa baru masuk setelah data yang ada</div>
            </div>
          </label>
          <label class="radio-card">
            <input type="radio" name="gasImportMode" value="replace" />
            <div>
              <strong>Ganti seluruh daftar siswa</strong>
              <div style="color:#64748b; margin-top:2px;">Hapus daftar lama dan pakai data import</div>
            </div>
          </label>
        </div>

        <div id="importError" style="display:none; margin-top:12px; padding:10px 12px; background:#fef2f2; border:1px solid #fecaca; color:#b91c1c; border-radius:8px; font-size:12px;"></div>

        <div id="importPreviewWrap" style="display:none; margin-top:12px; border:1px solid var(--border); border-radius:8px; overflow:hidden;">
          <div style="padding:8px 12px; background:#f8fafc; border-bottom:1px solid var(--border); font-size:12px; font-weight:600;" id="importPreviewTitle">Pratinjau</div>
          <div style="max-height:180px; overflow-y:auto;">
            <table>
              <thead><tr><th>No</th><th>NIS</th><th>NISN</th><th>Nama Siswa</th><th class="num">L/P</th><th>Ekskul</th></tr></thead>
              <tbody id="importPreviewBody"></tbody>
            </table>
          </div>
        </div>
      </div>
      <div class="toolbar" style="justify-content:flex-end; border-top:1px solid var(--border); border-bottom:none;">
        <button class="btn" onclick="closeImportModal()">Batal</button>
        <button class="btn btn-primary" id="btnConfirmImport" onclick="confirmImportStudents()">Import Siswa</button>
      </div>
    </div>
  </div>

  <div class="toast no-print" id="toast"></div>

  <script>
    var SUBJECTS = [
      { key: 'agama', short: 'Agama', full: 'Pendidikan Agama dan Budi Pekerti' },
      { key: 'pkn', short: 'PKN', full: 'Pendidikan Pancasila (PKN)' },
      { key: 'bindo', short: 'B. Indo', full: 'Bahasa Indonesia' },
      { key: 'matematika', short: 'MTK', full: 'Matematika' },
      { key: 'ipas', short: 'IPAS', full: 'Ilmu Pengetahuan Alam dan Sosial (IPAS)' },
      { key: 'seni', short: 'Seni', full: 'Seni dan Budaya' },
      { key: 'pjok', short: 'PJOK', full: 'Pendidikan Jasmani, Olahraga, dan Kesehatan' },
      { key: 'binggris', short: 'B. Ing', full: 'Bahasa Inggris' },
      { key: 'bsunda', short: 'B. Sunda', full: 'Bahasa Sunda' },
      { key: 'kokurikuler', short: 'Kokurikuler', full: 'Kokurikuler (Projek Penguatan Profil Pelajar)' }
    ];

    var ALL_SUBJECT_KEYS = SUBJECTS.map(function(s) { return s.key; });
    var ATTITUDE_OPTIONS = ['Perlu Bimbingan', 'Cukup', 'Baik', 'Sangat Baik'];
    var nilaiMode = 'per-tp';
    var activeSubject = 'ipas';
    var appState = { settings: { bobotPsas: 30, bobotKehadiran: 10, bobotPerilaku: 10, bobotKerapihan: 10, absenIntegratedSubjects: ALL_SUBJECT_KEYS.slice() }, tpConfig: {}, students: [] };

    function normalizeAbsenSubjects(raw) {
      if (raw === undefined || raw === null) return ALL_SUBJECT_KEYS.slice();
      var arr = Array.isArray(raw) ? raw : String(raw).split(',');
      var cleaned = [];
      for (var i = 0; i < arr.length; i++) {
        var k = String(arr[i] || '').trim().toLowerCase();
        if (ALL_SUBJECT_KEYS.indexOf(k) !== -1 && cleaned.indexOf(k) === -1) cleaned.push(k);
      }
      return cleaned;
    }

    function isSubjectAbsenIntegrated(subjectKey) {
      var s = appState.settings || {};
      var list = normalizeAbsenSubjects(s.absenIntegratedSubjects);
      return list.indexOf(subjectKey) !== -1;
    }

    function setAbsenSubjects(list) {
      if (!appState.settings) appState.settings = {};
      appState.settings.absenIntegratedSubjects = normalizeAbsenSubjects(list);
      syncAllStudentsGrades();
      renderAll();
      scheduleAutoSave();
    }

    function toggleAbsenSubject(subjectKey) {
      if (!appState.settings) appState.settings = {};
      var cur = normalizeAbsenSubjects(appState.settings.absenIntegratedSubjects);
      var idx = cur.indexOf(subjectKey);
      if (idx !== -1) cur.splice(idx, 1);
      else cur.push(subjectKey);
      appState.settings.absenIntegratedSubjects = cur;
      syncAllStudentsGrades();
      renderAll();
      scheduleAutoSave();
    }

    function normalizeAttitude(val) {
      var s = String(val || '').trim().toLowerCase();
      if (s === 'sangat baik' || s === 'sb' || s === 'a') return 'Sangat Baik';
      if (s === 'cukup' || s === 'c') return 'Cukup';
      if (s === 'perlu bimbingan' || s === 'pb' || s === 'kurang' || s === 'd') return 'Perlu Bimbingan';
      return 'Baik';
    }

    function getAttitudeScore(val) {
      var norm = normalizeAttitude(val);
      if (norm === 'Sangat Baik') return 95;
      if (norm === 'Baik') return 85;
      if (norm === 'Cukup') return 75;
      return 60;
    }

    function buildAttitudeSelect(studentId, field, currentVal) {
      var norm = normalizeAttitude(currentVal);
      var style = 'padding:4px 6px; font-size:11.5px; font-weight:600; border-radius:6px; border:1px solid #cbd5e1;';
      if (norm === 'Sangat Baik') style += ' background:#ecfdf5; border-color:#a7f3d0; color:#065f46;';
      else if (norm === 'Baik') style += ' background:#f0fdfa; border-color:#99f6e4; color:#115e59;';
      else if (norm === 'Cukup') style += ' background:#fffbeb; border-color:#fde68a; color:#92400e;';
      else style += ' background:#fef2f2; border-color:#fecaca; color:#b91c1c;';
      var opts = '';
      for (var i = 0; i < ATTITUDE_OPTIONS.length; i++) {
        var o = ATTITUDE_OPTIONS[i];
        opts += '<option value="' + o + '"' + (o === norm ? ' selected' : '') + '>' + o + '</option>';
      }
      return '<select style="' + style + '" onchange="updateAttitude(\\'' + studentId + '\\', \\'' + field + '\\', this.value)">' + opts + '</select>';
    }

    function showToast(msg) {
      var el = document.getElementById('toast');
      el.textContent = msg;
      el.classList.add('show');
      setTimeout(function() { el.classList.remove('show'); }, 3000);
    }

    function escapeHtml(str) {
      return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function setNilaiMode(mode) {
      nilaiMode = mode;
      document.getElementById('btnModeTp').classList.toggle('active', mode === 'per-tp');
      document.getElementById('btnModeStatus').classList.toggle('active', mode === 'ketercapaian');
      document.getElementById('btnModeRekap').classList.toggle('active', mode === 'rekap');
      document.getElementById('perTpControls').style.display = (mode === 'per-tp' || mode === 'ketercapaian') ? 'block' : 'none';
      document.getElementById('perTpActions').style.display = mode === 'per-tp' ? 'flex' : 'none';
      document.getElementById('ketercapaianActions').style.display = mode === 'ketercapaian' ? 'flex' : 'none';
      document.getElementById('tpDescList').style.display = mode === 'per-tp' ? 'block' : 'none';
      renderAll();
    }

    function selectSubject(key) {
      activeSubject = key;
      renderAll();
    }

    function switchTab(tabName, btn) {
      var tabs = ['nilai', 'absensi', 'rapor', 'pengaturan'];
      for (var i = 0; i < tabs.length; i++) {
        document.getElementById('tab-' + tabs[i]).style.display = tabs[i] === tabName ? 'block' : 'none';
      }
      var btns = document.querySelectorAll('.nav-tab');
      for (var j = 0; j < btns.length; j++) btns[j].classList.remove('active');
      if (btn) btn.classList.add('active');
      if (tabName === 'rapor') renderRapor();
    }

    var autoSaveTimer = null;
    var isSavingToSheet = false;
    var queuedAutoSave = false;
    var hasUnsavedChanges = false;

    function setSyncStatus(text, tone) {
      var el = document.getElementById('syncStatus');
      if (!el) return;
      el.textContent = text;
      el.className = 'sync-pill sync-' + (tone || 'saved');
    }

    function scheduleAutoSave() {
      hasUnsavedChanges = true;
      if (typeof google === 'undefined' || !google.script || !google.script.run) {
        setSyncStatus('Perubahan lokal (belum tersambung Sheet)', 'pending');
        return;
      }
      setSyncStatus('Menunggu simpan otomatis...', 'pending');
      if (autoSaveTimer) clearTimeout(autoSaveTimer);
      autoSaveTimer = setTimeout(function() {
        autoSaveTimer = null;
        runSheetSave(false);
      }, 650);
    }

    function runSheetSave(isManual) {
      if (autoSaveTimer) {
        clearTimeout(autoSaveTimer);
        autoSaveTimer = null;
      }
      var btn = document.getElementById('btnSave');
      if (typeof google === 'undefined' || !google.script || !google.script.run) {
        if (isManual) showToast('Jalankan di Google Apps Script untuk menyimpan ke Sheet.');
        return;
      }
      if (isSavingToSheet) {
        queuedAutoSave = true;
        setSyncStatus('Menyimpan perubahan terbaru...', 'saving');
        return;
      }
      isSavingToSheet = true;
      queuedAutoSave = false;
      hasUnsavedChanges = false;
      setSyncStatus('Menyimpan otomatis...', 'saving');
      if (isManual && btn) {
        btn.disabled = true;
        btn.textContent = 'Menyimpan...';
      }
      google.script.run
        .withSuccessHandler(function(res) {
          isSavingToSheet = false;
          if (btn) {
            btn.disabled = false;
            btn.textContent = 'Simpan ke Sheet';
          }
          if (queuedAutoSave) {
            queuedAutoSave = false;
            runSheetSave(false);
            return;
          }
          hasUnsavedChanges = false;
          setSyncStatus('Tersimpan otomatis (' + res.updatedAt + ')', 'saved');
          if (isManual) {
            showToast('Berhasil menyimpan ' + res.count + ' siswa, TP & PSAS (' + res.updatedAt + ')');
          }
        })
        .withFailureHandler(function(err) {
          isSavingToSheet = false;
          hasUnsavedChanges = true;
          if (btn) {
            btn.disabled = false;
            btn.textContent = 'Simpan ke Sheet';
          }
          setSyncStatus('Gagal simpan otomatis', 'error');
          showToast('Gagal menyimpan: ' + err.message);
        })
        .saveAllData(appState);
    }

    window.addEventListener('beforeunload', function(e) {
      if (hasUnsavedChanges || isSavingToSheet) {
        e.preventDefault();
        e.returnValue = '';
      }
    });

    function loadData() {
      if (typeof google !== 'undefined' && google.script && google.script.run) {
        setSyncStatus('Memuat data Sheet...', 'saving');
        google.script.run
          .withSuccessHandler(function(res) {
            if (res) {
              appState = res;
              if (!appState.settings) appState.settings = {};
              appState.settings.absenIntegratedSubjects = normalizeAbsenSubjects(appState.settings.absenIntegratedSubjects);
            }
            hasUnsavedChanges = false;
            queuedAutoSave = false;
            setSyncStatus('Tersinkron dengan Sheet', 'saved');
            renderSettingsForm();
            renderAll();
          })
          .withFailureHandler(function(err) {
            setSyncStatus('Gagal memuat data', 'error');
            showToast('Gagal memuat data: ' + err.message);
          })
          .getInitialData();
      } else {
        setSyncStatus('Mode Pratinjau', 'pending');
        renderSettingsForm();
        renderAll();
      }
    }

    function reloadFromSheet() {
      var btn = document.getElementById('btnReload');
      if (btn) { btn.disabled = true; btn.textContent = 'Memuat...'; }
      if (typeof google !== 'undefined' && google.script && google.script.run) {
        setSyncStatus('Memuat ulang Sheet...', 'saving');
        google.script.run
          .withSuccessHandler(function(res) {
            if (btn) { btn.disabled = false; btn.textContent = 'Muat Ulang dari Sheet'; }
            if (res) {
              appState = res;
              if (!appState.settings) appState.settings = {};
              appState.settings.absenIntegratedSubjects = normalizeAbsenSubjects(appState.settings.absenIntegratedSubjects);
            }
            hasUnsavedChanges = false;
            queuedAutoSave = false;
            setSyncStatus('Tersinkron dengan Sheet', 'saved');
            renderSettingsForm();
            renderAll();
            showToast('Data terbaru berhasil dimuat dari Google Sheets.');
          })
          .withFailureHandler(function(err) {
            if (btn) { btn.disabled = false; btn.textContent = 'Muat Ulang dari Sheet'; }
            setSyncStatus('Gagal memuat ulang', 'error');
            showToast('Gagal memuat ulang: ' + err.message);
          })
          .getInitialData();
      } else {
        if (btn) { btn.disabled = false; btn.textContent = 'Muat Ulang dari Sheet'; }
        showToast('Jalankan di Google Apps Script untuk memuat ulang dari Sheet.');
      }
    }

    function saveToSheet() {
      runSheetSave(true);
    }

    function calcTpAvgFor(student, subjectKey) {
      var tps = appState.tpConfig[subjectKey] || [];
      if (tps.length === 0) return Number(student.grades[subjectKey]) || 0;
      var sum = 0;
      for (var i = 0; i < tps.length; i++) {
        sum += Number((student.tpGrades[subjectKey] || {})[tps[i].id]) || 0;
      }
      return sum / tps.length;
    }

    function getNormalizedWeights() {
      var s = appState.settings || {};
      var pRaw = Number(s.bobotPsas);
      var bobotPsas = Math.max(0, Math.min(100, (s.bobotPsas !== undefined && s.bobotPsas !== '' && !isNaN(pRaw)) ? pRaw : 30));
      var aRaw = Number(s.bobotKehadiran);
      var bobotKehadiran = Math.max(0, Math.min(100 - bobotPsas, (s.bobotKehadiran !== undefined && s.bobotKehadiran !== '' && !isNaN(aRaw)) ? aRaw : 10));
      var prRaw = Number(s.bobotPerilaku);
      var bobotPerilaku = Math.max(0, Math.min(100 - bobotPsas - bobotKehadiran, (s.bobotPerilaku !== undefined && s.bobotPerilaku !== '' && !isNaN(prRaw)) ? prRaw : 10));
      var krRaw = Number(s.bobotKerapihan);
      var bobotKerapihan = Math.max(0, Math.min(100 - bobotPsas - bobotKehadiran - bobotPerilaku, (s.bobotKerapihan !== undefined && s.bobotKerapihan !== '' && !isNaN(krRaw)) ? krRaw : 10));
      var bobotTp = Math.max(0, 100 - bobotPsas - bobotKehadiran - bobotPerilaku - bobotKerapihan);
      return {
        bobotPsas: bobotPsas,
        bobotKehadiran: bobotKehadiran,
        bobotPerilaku: bobotPerilaku,
        bobotKerapihan: bobotKerapihan,
        bobotTp: bobotTp
      };
    }

    function syncStudentSubjectGrade(student, subjectKey) {
      var w = getNormalizedWeights();
      var rataTp = calcTpAvgFor(student, subjectKey);
      var psasVal = Math.max(0, Number((student.psasGrades || {})[subjectKey]) || 0);
      if (rataTp <= 0 && psasVal <= 0) {
        student.grades[subjectKey] = 0;
        return;
      }
      var useAbsen = isSubjectAbsenIntegrated(subjectKey);
      var effHadir = useAbsen ? w.bobotKehadiran : 0;
      var effPr = useAbsen ? w.bobotPerilaku : 0;
      var effKr = useAbsen ? w.bobotKerapihan : 0;
      var effTp = useAbsen ? w.bobotTp : (w.bobotTp + w.bobotKehadiran + w.bobotPerilaku + w.bobotKerapihan);
      var s = appState.settings || {};
      var hariEfektif = (s.hariEfektif !== undefined && s.hariEfektif !== '' && !isNaN(Number(s.hariEfektif))) ? Number(s.hariEfektif) : 112;
      var attRate = calcAttendanceRate(student, hariEfektif);
      var prScore = getAttitudeScore(student.perilaku);
      var krScore = getAttitudeScore(student.kerapihan);
      student.grades[subjectKey] = Math.round((rataTp * effTp + psasVal * w.bobotPsas + attRate * effHadir + prScore * effPr + krScore * effKr) / 100);
    }

    function syncAllStudentsGrades() {
      for (var i = 0; i < appState.students.length; i++) {
        for (var j = 0; j < SUBJECTS.length; j++) {
          syncStudentSubjectGrade(appState.students[i], SUBJECTS[j].key);
        }
      }
    }

    function updateWeight(changedKey, rawVal) {
      var val = Math.max(0, Math.min(100, isNaN(Number(rawVal)) ? 0 : Number(rawVal)));
      var w = getNormalizedWeights();
      var cur = {
        bobotPsas: w.bobotPsas,
        bobotKehadiran: w.bobotKehadiran,
        bobotPerilaku: w.bobotPerilaku,
        bobotKerapihan: w.bobotKerapihan
      };
      cur[changedKey] = val;
      var keys = ['bobotPsas', 'bobotKehadiran', 'bobotPerilaku', 'bobotKerapihan'];
      var rem = 100 - val;
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (k === changedKey) continue;
        if (cur[k] > rem) cur[k] = rem;
        rem -= cur[k];
      }
      appState.settings.bobotPsas = cur.bobotPsas;
      appState.settings.bobotKehadiran = cur.bobotKehadiran;
      appState.settings.bobotPerilaku = cur.bobotPerilaku;
      appState.settings.bobotKerapihan = cur.bobotKerapihan;
      syncAllStudentsGrades();
      renderSettingsForm();
      renderAll();
      scheduleAutoSave();
    }

    function getStudentById(studentId) {
      for (var i = 0; i < appState.students.length; i++) {
        if (appState.students[i].id === studentId) return appState.students[i];
      }
      return null;
    }

    function refreshLiveTpRowCells(st, subjectKey, inputEl, parsedVal) {
      var s = appState.settings || {};
      var kktp = (s.kktp !== undefined && s.kktp !== '' && !isNaN(Number(s.kktp))) ? Number(s.kktp) : 75;
      if (inputEl && inputEl.classList) {
        inputEl.classList.toggle('score-low', parsedVal < kktp);
      }
      var rtpEl = document.getElementById('rtp-' + st.id);
      if (rtpEl) rtpEl.textContent = calcTpAvgFor(st, subjectKey).toFixed(1);
      var finVal = Number(st.grades[subjectKey]) || 0;
      var finEl = document.getElementById('fin-' + st.id);
      if (finEl) finEl.textContent = String(finVal);
      var prdEl = document.getElementById('prd-' + st.id);
      if (prdEl) {
        var pObj = getPredikat(finVal, kktp);
        prdEl.textContent = pObj.huruf + ' · ' + pObj.label;
      }
    }

    function handleLiveTpInput(studentId, subjectKey, tpId, inputEl) {
      var raw = String(inputEl.value || '').trim();
      if (raw === '') return;
      var parsed = Number(raw);
      if (isNaN(parsed) || parsed < 0 || parsed > 100) return;
      var st = getStudentById(studentId);
      if (!st) return;
      if (!st.tpGrades[subjectKey]) st.tpGrades[subjectKey] = {};
      st.tpGrades[subjectKey][tpId] = parsed;
      syncStudentSubjectGrade(st, subjectKey);
      refreshLiveTpRowCells(st, subjectKey, inputEl, parsed);
      scheduleAutoSave();
    }

    function handleLivePsasInput(studentId, subjectKey, inputEl) {
      var raw = String(inputEl.value || '').trim();
      if (raw === '') return;
      var parsed = Number(raw);
      if (isNaN(parsed) || parsed < 0 || parsed > 100) return;
      var st = getStudentById(studentId);
      if (!st) return;
      if (!st.psasGrades) st.psasGrades = {};
      st.psasGrades[subjectKey] = parsed;
      syncStudentSubjectGrade(st, subjectKey);
      refreshLiveTpRowCells(st, subjectKey, inputEl, parsed);
      scheduleAutoSave();
    }

    function updateTpGrade(studentId, subjectKey, tpId, val) {
      var num = Math.max(0, Math.min(100, isNaN(Number(val)) ? 0 : Number(val)));
      for (var i = 0; i < appState.students.length; i++) {
        if (appState.students[i].id === studentId) {
          if (!appState.students[i].tpGrades[subjectKey]) appState.students[i].tpGrades[subjectKey] = {};
          appState.students[i].tpGrades[subjectKey][tpId] = num;
          syncStudentSubjectGrade(appState.students[i], subjectKey);
          break;
        }
      }
      renderAll();
      scheduleAutoSave();
    }

    function updatePsasGrade(studentId, subjectKey, val) {
      var num = Math.max(0, Math.min(100, isNaN(Number(val)) ? 0 : Number(val)));
      for (var i = 0; i < appState.students.length; i++) {
        if (appState.students[i].id === studentId) {
          if (!appState.students[i].psasGrades) appState.students[i].psasGrades = {};
          appState.students[i].psasGrades[subjectKey] = num;
          syncStudentSubjectGrade(appState.students[i], subjectKey);
          break;
        }
      }
      renderAll();
      scheduleAutoSave();
    }

    function updateTpCode(subjectKey, tpId, val) {
      var list = appState.tpConfig[subjectKey] || [];
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === tpId) { list[i].kode = val; break; }
      }
      renderAll();
      scheduleAutoSave();
    }

    function updateTpDesc(subjectKey, tpId, val) {
      var list = appState.tpConfig[subjectKey] || [];
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === tpId) { list[i].deskripsi = val; break; }
      }
      scheduleAutoSave();
    }

    function addTp() {
      var list = appState.tpConfig[activeSubject] || [];
      var nextNum = list.length + 1;
      var newId = activeSubject + '-tp' + Date.now();
      list.push({ id: newId, kode: 'TP ' + nextNum, deskripsi: 'Tujuan Pembelajaran ' + nextNum });
      appState.tpConfig[activeSubject] = list;
      for (var i = 0; i < appState.students.length; i++) {
        var st = appState.students[i];
        if (!st.tpGrades[activeSubject]) st.tpGrades[activeSubject] = {};
        st.tpGrades[activeSubject][newId] = st.grades[activeSubject] || 80;
        syncStudentSubjectGrade(st, activeSubject);
      }
      renderAll();
      scheduleAutoSave();
    }

    function removeTp(tpId) {
      var list = appState.tpConfig[activeSubject] || [];
      if (list.length <= 1) return;
      var next = list.filter(function(tp) { return tp.id !== tpId; });
      for (var i = 0; i < next.length; i++) {
        if (/^TP \\d+$/.test(next[i].kode)) next[i].kode = 'TP ' + (i + 1);
      }
      appState.tpConfig[activeSubject] = next;
      for (var s = 0; s < appState.students.length; s++) {
        if (appState.students[s].tpGrades[activeSubject]) {
          delete appState.students[s].tpGrades[activeSubject][tpId];
          syncStudentSubjectGrade(appState.students[s], activeSubject);
        }
      }
      renderAll();
      scheduleAutoSave();
    }

    function updateAttendance(studentId, field, val) {
      var num = Math.max(0, Number(val) || 0);
      for (var i = 0; i < appState.students.length; i++) {
        if (appState.students[i].id === studentId) {
          appState.students[i].attendance[field] = num;
          for (var j = 0; j < SUBJECTS.length; j++) {
            syncStudentSubjectGrade(appState.students[i], SUBJECTS[j].key);
          }
          break;
        }
      }
      renderAll();
      scheduleAutoSave();
    }

    function updateAttitude(studentId, field, val) {
      var norm = normalizeAttitude(val);
      for (var i = 0; i < appState.students.length; i++) {
        if (appState.students[i].id === studentId) {
          appState.students[i][field] = norm;
          for (var j = 0; j < SUBJECTS.length; j++) {
            syncStudentSubjectGrade(appState.students[i], SUBJECTS[j].key);
          }
          break;
        }
      }
      renderAll();
      scheduleAutoSave();
    }

    function updateHariEfektif(val) {
      appState.settings.hariEfektif = Math.max(1, Number(val) || 112);
      syncAllStudentsGrades();
      renderSettingsForm();
      renderAll();
      scheduleAutoSave();
    }

    function deleteStudent(id) {
      appState.students = appState.students.filter(function(s) { return s.id !== id; });
      renderAll();
      scheduleAutoSave();
    }

    function openAddModal() { document.getElementById('addModal').classList.add('open'); }
    function closeAddModal() { document.getElementById('addModal').classList.remove('open'); }
    function confirmAddStudent() {
      var nama = document.getElementById('newNama').value.trim();
      if (!nama) { showToast('Nama siswa wajib diisi.'); return; }
      var nis = document.getElementById('newNis').value.trim() || String(242501000 + appState.students.length + 1);
      var nisn = document.getElementById('newNisn').value.trim() || '-';
      var jk = document.getElementById('newJk').value;
      var ekskul = document.getElementById('newEkskul').value.trim() || 'Pramuka';
      var perilaku = normalizeAttitude(document.getElementById('newPerilaku').value);
      var kerapihan = normalizeAttitude(document.getElementById('newKerapihan').value);
      var grades = {};
      var psasGrades = {};
      var tpGrades = {};
      var newSt = {
        id: 's-' + Date.now(), nis: nis, nisn: nisn, nama: nama, jenisKelamin: jk,
        grades: grades, tpGrades: tpGrades, psasGrades: psasGrades, attendance: { sakit: 0, izin: 0, alpa: 0 },
        perilaku: perilaku, kerapihan: kerapihan,
        ekstrakurikuler: ekskul, predikatEkskul: 'Baik',
        catatanWali: 'Terus tingkatkan semangat belajar dan kedisiplinan di sekolah.'
      };
      for (var i = 0; i < SUBJECTS.length; i++) {
        var mk = SUBJECTS[i].key;
        grades[mk] = 80;
        psasGrades[mk] = 80;
        tpGrades[mk] = {};
        var tps = appState.tpConfig[mk] || [];
        for (var j = 0; j < tps.length; j++) tpGrades[mk][tps[j].id] = 80;
        syncStudentSubjectGrade(newSt, mk);
      }
      appState.students.push(newSt);
      document.getElementById('newNama').value = '';
      closeAddModal();
      renderAll();
      scheduleAutoSave();
    }

    function calcSum(st) {
      var total = 0;
      for (var i = 0; i < SUBJECTS.length; i++) total += Number(st.grades[SUBJECTS[i].key]) || 0;
      return total;
    }
    function calcAvg(st) { return calcSum(st) / SUBJECTS.length; }
    function calcPresentDays(st, hariEfektif) {
      var att = st.attendance || {};
      var tot = (Number(att.sakit) || 0) + (Number(att.izin) || 0) + (Number(att.alpa) || 0);
      return Math.max(0, hariEfektif - tot);
    }
    function calcAttendanceRate(st, hariEfektif) {
      if (hariEfektif <= 0) return 100;
      return (calcPresentDays(st, hariEfektif) / hariEfektif) * 100;
    }
    function getPredikat(score, kktp) {
      if (score >= 90) return { huruf: 'A', label: 'Sangat Baik' };
      if (score >= 80) return { huruf: 'B', label: 'Baik' };
      if (score >= kktp) return { huruf: 'C', label: 'Cukup' };
      return { huruf: 'D', label: 'Perlu Bimbingan' };
    }

    var importSourceMode = 'file';
    var importDrafts = [];

    function openImportModal() {
      importDrafts = [];
      document.getElementById('importFileInput').value = '';
      document.getElementById('importFileLabel').textContent = 'Klik untuk memilih file .xlsx, .xls, atau .csv';
      document.getElementById('importPasteText').value = '';
      document.getElementById('importError').style.display = 'none';
      document.getElementById('importPreviewWrap').style.display = 'none';
      switchImportSource('file');
      document.getElementById('importModal').classList.add('open');
    }

    function closeImportModal() {
      document.getElementById('importModal').classList.remove('open');
    }

    function switchImportSource(src) {
      importSourceMode = src;
      document.getElementById('btnImportFile').classList.toggle('active', src === 'file');
      document.getElementById('btnImportPaste').classList.toggle('active', src === 'paste');
      document.getElementById('importFileBox').style.display = src === 'file' ? 'block' : 'none';
      document.getElementById('importPasteBox').style.display = src === 'paste' ? 'block' : 'none';
      document.getElementById('importError').style.display = 'none';
    }

    function normalizeJkImport(raw) {
      var s = String(raw || '').trim().toUpperCase();
      if (s === 'P' || s.indexOf('PEREMPUAN') === 0 || s === 'PR' || s === 'W') return 'P';
      return 'L';
    }

    function mapImportRowsToDrafts(rows) {
      var nonEmpty = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (!Array.isArray(r)) continue;
        var hasVal = false;
        for (var c = 0; c < r.length; c++) {
          if (String(r[c] === undefined || r[c] === null ? '' : r[c]).trim() !== '') { hasVal = true; break; }
        }
        if (hasVal) nonEmpty.push(r);
      }
      if (nonEmpty.length === 0) return [];

      var firstLower = nonEmpty[0].map(function(c) { return String(c || '').trim().toLowerCase(); });
      var namaIdx = -1;
      for (var h = 0; h < firstLower.length; h++) {
        var hd = firstLower[h];
        if (hd === 'nama' || hd === 'nama siswa' || hd === 'nama lengkap' || hd === 'peserta didik' || hd.indexOf('nama') !== -1) {
          namaIdx = h; break;
        }
      }

      var startIdx = 0;
      var colMap = { nis: -1, nisn: -1, nama: -1, jk: -1, ekskul: -1 };
      if (namaIdx !== -1) {
        startIdx = 1;
        colMap.nama = namaIdx;
        for (var k = 0; k < firstLower.length; k++) {
          if (k === colMap.nama) continue;
          var lbl = firstLower[k];
          if (lbl === 'nis' || lbl === 'no induk') colMap.nis = k;
          else if (lbl === 'nisn') colMap.nisn = k;
          else if (lbl === 'l/p' || lbl === 'jk' || lbl.indexOf('kelamin') !== -1 || lbl === 'gender') colMap.jk = k;
          else if (lbl.indexOf('ekskul') !== -1 || lbl.indexOf('ekstra') !== -1) colMap.ekskul = k;
        }
      } else {
        var cnt = nonEmpty[0].length;
        if (cnt === 1) { colMap.nama = 0; }
        else if (cnt === 2) {
          var v1 = String(nonEmpty[0][1] || '').trim().toUpperCase();
          if (v1 === 'L' || v1 === 'P' || v1 === 'LAKI-LAKI' || v1 === 'PEREMPUAN') {
            colMap.nama = 0; colMap.jk = 1;
          } else {
            colMap.nis = 0; colMap.nama = 1;
          }
        } else if (cnt === 3) {
          colMap.nis = 0; colMap.nama = 1; colMap.jk = 2;
        } else {
          var firstCell = String(nonEmpty[0][0] || '').trim();
          if (/^\\d{1,2}$/.test(firstCell)) {
            colMap.nis = 1; colMap.nama = 2; colMap.jk = 3;
            if (cnt >= 5) colMap.ekskul = 4;
          } else {
            colMap.nis = 0; colMap.nisn = 1; colMap.nama = 2; colMap.jk = 3;
            if (cnt >= 5) colMap.ekskul = 4;
          }
        }
      }

      var out = [];
      for (var rowIdx = startIdx; rowIdx < nonEmpty.length; rowIdx++) {
        var row = nonEmpty[rowIdx];
        var namaVal = colMap.nama >= 0 ? String(row[colMap.nama] || '').trim() : '';
        if (!namaVal) continue;
        var seq = out.length + 1;
        var nisRaw = colMap.nis >= 0 ? String(row[colMap.nis] || '').trim() : '';
        var nisnRaw = colMap.nisn >= 0 ? String(row[colMap.nisn] || '').trim() : '';
        var jkRaw = colMap.jk >= 0 ? row[colMap.jk] : 'L';
        var eksRaw = colMap.ekskul >= 0 ? String(row[colMap.ekskul] || '').trim() : '';
        out.push({
          nis: nisRaw || ('242502' + (seq < 10 ? '00' + seq : (seq < 100 ? '0' + seq : seq))),
          nisn: nisnRaw || '-',
          nama: namaVal,
          jenisKelamin: normalizeJkImport(jkRaw),
          ekstrakurikuler: eksRaw || 'Pramuka'
        });
      }
      return out;
    }

    function renderImportPreview(errMsg) {
      var errEl = document.getElementById('importError');
      var wrap = document.getElementById('importPreviewWrap');
      if (errMsg) {
        errEl.textContent = errMsg;
        errEl.style.display = 'block';
      } else {
        errEl.style.display = 'none';
      }
      if (importDrafts.length === 0) {
        wrap.style.display = 'none';
        return;
      }
      document.getElementById('importPreviewTitle').textContent = 'Pratinjau Data Terbaca (' + importDrafts.length + ' siswa)';
      var body = '';
      for (var i = 0; i < importDrafts.length; i++) {
        var d = importDrafts[i];
        body += '<tr><td class="mono">' + (i + 1) + '</td><td class="mono">' + escapeHtml(d.nis) + '</td>' +
          '<td class="mono">' + escapeHtml(d.nisn) + '</td><td style="font-weight:600;">' + escapeHtml(d.nama) + '</td>' +
          '<td class="num">' + d.jenisKelamin + '</td><td>' + escapeHtml(d.ekstrakurikuler) + '</td></tr>';
      }
      document.getElementById('importPreviewBody').innerHTML = body;
      wrap.style.display = 'block';
    }

    function handleImportFile(input) {
      var file = input.files && input.files[0];
      if (!file) return;
      if (typeof XLSX === 'undefined') { showToast('Library Excel sedang dimuat...'); return; }
      document.getElementById('importFileLabel').textContent = 'File dipilih: ' + file.name;
      var reader = new FileReader();
      reader.onload = function(e) {
        try {
          var data = new Uint8Array(e.target.result);
          var wb = XLSX.read(data, { type: 'array' });
          var sheet = wb.Sheets[wb.SheetNames[0]];
          var rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
          importDrafts = mapImportRowsToDrafts(rows);
          renderImportPreview(importDrafts.length === 0 ? 'Tidak ditemukan baris nama siswa yang valid pada file tersebut.' : '');
        } catch (err) {
          importDrafts = [];
          renderImportPreview('Gagal membaca file. Pastikan formatnya .xlsx, .xls, atau .csv yang valid.');
        }
      };
      reader.readAsArrayBuffer(file);
    }

    function handleImportPaste(text) {
      var trimmed = String(text || '').trim();
      if (!trimmed) { importDrafts = []; renderImportPreview(''); return; }
      var lines = trimmed.split(/\\r?\\n/).map(function(l) { return l.trim(); }).filter(Boolean);
      var tabChar = String.fromCharCode(9);
      var rows = lines.map(function(line) {
        if (line.indexOf(tabChar) !== -1) return line.split(tabChar).map(function(c) { return c.trim(); });
        if (line.indexOf(';') !== -1) return line.split(';').map(function(c) { return c.trim(); });
        if (line.indexOf(',') !== -1) return line.split(',').map(function(c) { return c.trim(); });
        return [line];
      });
      importDrafts = mapImportRowsToDrafts(rows);
      renderImportPreview(importDrafts.length === 0 ? 'Format teks belum terbaca. Masukkan minimal satu nama siswa.' : '');
    }

    function downloadImportTemplate() {
      if (typeof XLSX === 'undefined') { showToast('Library Excel sedang dimuat...'); return; }
      var wb = XLSX.utils.book_new();
      var rows = [
        ['NIS', 'NISN', 'Nama Siswa', 'L/P', 'Ekstrakurikuler'],
        ['242501009', '0154829109', 'Kirana Larasati', 'P', 'Pramuka & Tari'],
        ['242501010', '0154829110', 'Naufal Azka Ramadhan', 'L', 'Pramuka & Futsal']
      ];
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'Template Siswa');
      XLSX.writeFile(wb, 'Template_Import_Siswa_SD.xlsx');
    }

    function confirmImportStudents() {
      if (importDrafts.length === 0) {
        renderImportPreview('Silakan pilih file atau tempel daftar siswa terlebih dahulu.');
        return;
      }
      var modeRadio = document.querySelector('input[name="gasImportMode"]:checked');
      var mode = modeRadio ? modeRadio.value : 'append';
      var now = Date.now();
      var built = [];
      for (var i = 0; i < importDrafts.length; i++) {
        var d = importDrafts[i];
        var grades = {};
        var psasGrades = {};
        var tpGrades = {};
        var newStImp = {
          id: 's-' + now + '-' + i, nis: d.nis, nisn: d.nisn, nama: d.nama,
          jenisKelamin: d.jenisKelamin, grades: grades, tpGrades: tpGrades, psasGrades: psasGrades,
          attendance: { sakit: 0, izin: 0, alpa: 0 },
          perilaku: 'Baik', kerapihan: 'Baik',
          ekstrakurikuler: d.ekstrakurikuler || 'Pramuka', predikatEkskul: 'Baik',
          catatanWali: 'Menunjukkan sikap belajar yang baik dan terus berusaha meningkatkan prestasi.'
        };
        for (var m = 0; m < SUBJECTS.length; m++) {
          var mk = SUBJECTS[m].key;
          grades[mk] = 80;
          psasGrades[mk] = 80;
          tpGrades[mk] = {};
          var tps = appState.tpConfig[mk] || [];
          for (var j = 0; j < tps.length; j++) tpGrades[mk][tps[j].id] = 80;
          syncStudentSubjectGrade(newStImp, mk);
        }
        built.push(newStImp);
      }
      if (mode === 'replace') appState.students = built;
      else appState.students = appState.students.concat(built);
      closeImportModal();
      renderAll();
      scheduleAutoSave();
      showToast(built.length + ' siswa berhasil diimpor.');
    }

    function getDesc(subjectFull, score, nama, kktp, tps, tpScores) {
      var first = String(nama || 'Siswa').split(' ')[0];
      if (tps && tps.length > 0 && tpScores) {
        var ranked = tps.map(function(tp) { return { tp: tp, val: Number(tpScores[tp.id]) || 0 }; })
          .sort(function(a, b) { return b.val - a.val; });
        var best = ranked[0];
        var low = ranked[ranked.length - 1];
        var bTxt = best.tp.deskripsi.charAt(0).toLowerCase() + best.tp.deskripsi.slice(1);
        var lTxt = low.tp.deskripsi.charAt(0).toLowerCase() + low.tp.deskripsi.slice(1);
        if (best.val >= 90 && low.val >= kktp) return 'Ananda ' + first + ' menunjukkan penguasaan sangat baik dalam ' + bTxt + '.';
        if (low.val < kktp && ranked.length > 1) return 'Ananda ' + first + ' menunjukkan pemahaman baik dalam ' + bTxt + ', namun perlu bimbingan dalam ' + lTxt + '.';
        if (low.val < kktp) return 'Ananda ' + first + ' memerlukan bimbingan khusus dalam ' + lTxt + '.';
        return 'Ananda ' + first + ' menunjukkan penguasaan baik dalam ' + bTxt + ' dan perlu penguatan dalam ' + lTxt + '.';
      }
      return 'Ananda ' + first + ' mengikuti pembelajaran ' + subjectFull + ' dengan baik.';
    }

    function renderSettingsForm() {
      var s = appState.settings;
      var fields = [
        { k: 'namaSekolah', label: 'Nama Sekolah' }, { k: 'npsn', label: 'NPSN' },
        { k: 'alamatSekolah', label: 'Alamat Sekolah' }, { k: 'kelas', label: 'Kelas' },
        { k: 'fase', label: 'Fase Kurikulum' },
        { k: 'semester', label: 'Semester', type: 'select', options: ['1 (Ganjil)', '2 (Genap)'] },
        { k: 'tahunAjaran', label: 'Tahun Pelajaran', type: 'select', options: ['2024/2025', '2025/2026', '2026/2027', '2027/2028', '2028/2029'] },
        { k: 'waliKelas', label: 'Nama Wali Kelas' },
        { k: 'nipWaliKelas', label: 'NIP Wali Kelas' }, { k: 'kepalaSekolah', label: 'Nama Kepala Sekolah' },
        { k: 'nipKepalaSekolah', label: 'NIP Kepala Sekolah' }, { k: 'kota', label: 'Kota/Kabupaten' },
        { k: 'tanggalRapor', label: 'Tanggal Rapor' }, { k: 'kktp', label: 'KKTP', type: 'number' },
        { k: 'hariEfektif', label: 'Hari Efektif', type: 'number' },
        { k: 'bobotPsas', label: 'Bobot PSAS (%)', type: 'number' },
        { k: 'bobotKehadiran', label: 'Bobot Kehadiran (%)', type: 'number' },
        { k: 'bobotPerilaku', label: 'Bobot Perilaku (%)', type: 'number' },
        { k: 'bobotKerapihan', label: 'Bobot Kerapihan (%)', type: 'number' }
      ];
      var html = '';
      for (var i = 0; i < fields.length; i++) {
        var f = fields[i];
        if (f.type === 'select') {
          var curVal = String(s[f.k] || '');
          var opts = f.options.slice();
          if (curVal && opts.indexOf(curVal) === -1) opts.push(curVal);
          var optHtml = '';
          for (var oi = 0; oi < opts.length; oi++) {
            optHtml += '<option value="' + escapeHtml(opts[oi]) + '"' + (opts[oi] === curVal ? ' selected' : '') + '>' + escapeHtml(opts[oi]) + '</option>';
          }
          html += '<div class="field"><label>' + f.label + '</label>' +
            '<select onchange="updateSetting(\\'' + f.k + '\\', this.value, \\'text\\')">' + optHtml + '</select></div>';
        } else {
          html += '<div class="field"><label>' + f.label + '</label>' +
            '<input type="' + (f.type || 'text') + '" value="' + escapeHtml(s[f.k]) + '" ' +
            'onchange="updateSetting(\\'' + f.k + '\\', this.value, \\'' + (f.type || 'text') + '\\')" /></div>';
        }
      }
      document.getElementById('settingsForm').innerHTML = html;
    }

    function updateSetting(key, value, type) {
      appState.settings[key] = type === 'number' ? (Number(value) || 0) : value;
      if (key === 'bobotPsas' || key === 'bobotKehadiran' || key === 'bobotPerilaku' || key === 'bobotKerapihan') updateWeight(key, value);
      else if (key === 'hariEfektif') updateHariEfektif(value);
      else {
        renderAll();
        scheduleAutoSave();
      }
    }

    function renderAll() {
      var activeCell = (document.activeElement && document.activeElement.getAttribute) ? document.activeElement.getAttribute('data-cell') : null;
      var s = appState.settings || {};
      var kktp = (s.kktp !== undefined && s.kktp !== '' && !isNaN(Number(s.kktp))) ? Number(s.kktp) : 75;
      var hariEfektif = (s.hariEfektif !== undefined && s.hariEfektif !== '' && !isNaN(Number(s.hariEfektif))) ? Number(s.hariEfektif) : 112;
      var w = getNormalizedWeights();
      var bobotPsas = w.bobotPsas;
      var bobotKehadiran = w.bobotKehadiran;
      var bobotPerilaku = w.bobotPerilaku;
      var bobotKerapihan = w.bobotKerapihan;
      var bobotTp = w.bobotTp;
      var pIn = document.getElementById('bobotPsasInput');
      if (pIn) pIn.value = String(bobotPsas);
      var aIn = document.getElementById('bobotKehadiranInput');
      if (aIn) aIn.value = String(bobotKehadiran);
      var prIn = document.getElementById('bobotPerilakuInput');
      if (prIn) prIn.value = String(bobotPerilaku);
      var krIn = document.getElementById('bobotKerapihanInput');
      if (krIn) krIn.value = String(bobotKerapihan);
      var tLbl = document.getElementById('bobotTpLabel');
      if (tLbl) tLbl.textContent = bobotTp + '%';
      var query = (document.getElementById('searchInput').value || '').toLowerCase();

      document.getElementById('headerSchool').textContent = s.namaSekolah || 'RaporKu SD';
      document.getElementById('headerMeta').innerHTML =
        'Kelas <strong>' + escapeHtml(s.kelas) + '</strong> · ' + escapeHtml(s.fase) +
        ' · Semester ' + escapeHtml(s.semester) + ' · TP ' + escapeHtml(s.tahunAjaran);
      var qSem = document.getElementById('quickSemester');
      if (qSem && s.semester) qSem.value = s.semester;
      var qYr = document.getElementById('quickTahunAjaran');
      if (qYr && s.tahunAjaran) {
        var foundYr = false;
        for (var qyi = 0; qyi < qYr.options.length; qyi++) {
          if (qYr.options[qyi].value === s.tahunAjaran) { foundYr = true; break; }
        }
        if (!foundYr) {
          var optNew = document.createElement('option');
          optNew.value = s.tahunAjaran;
          optNew.textContent = s.tahunAjaran;
          qYr.appendChild(optNew);
        }
        qYr.value = s.tahunAjaran;
      }
      var userBadge = document.getElementById('activeUserBadge');
      if (userBadge) {
        if (appState.activeUserEmail) {
          userBadge.style.display = 'inline';
          userBadge.textContent = '· ' + appState.activeUserEmail;
        } else {
          userBadge.style.display = 'none';
        }
      }
      document.getElementById('kktpBadge').textContent = kktp;
      document.getElementById('hariEfektifLabel').textContent = hariEfektif;
      document.getElementById('hariEfektifQuick').value = hariEfektif;

      var filtered = appState.students.filter(function(st) {
        return st.nama.toLowerCase().indexOf(query) !== -1 || String(st.nis).indexOf(query) !== -1;
      });

      var totalClassAvg = 0;
      if (appState.students.length > 0) {
        var acc = 0;
        for (var c = 0; c < appState.students.length; c++) acc += calcAvg(appState.students[c]);
        totalClassAvg = (acc / appState.students.length).toFixed(1);
      }
      document.getElementById('summaryMeta').innerHTML =
        'Total Siswa: <strong>' + appState.students.length + '</strong> · Rata-rata Kelas: <strong class="mono">' + totalClassAvg + '</strong>';

      // Update 4 Kartu Ringkasan KPI
      var totalTpAll = 0;
      for (var tCnt = 0; tCnt < SUBJECTS.length; tCnt++) {
        totalTpAll += (appState.tpConfig[SUBJECTS[tCnt].key] || []).length;
      }
      document.getElementById('kpiStudentCount').textContent = appState.students.length;
      document.getElementById('kpiStudentSub').textContent = '10 mapel · ' + totalTpAll + ' TP + PSAS';
      document.getElementById('kpiKktpValue').textContent = kktp;
      document.getElementById('kpiKktpSub').textContent = bobotTp + '% TP · ' + bobotPsas + '% PSAS · ' + bobotKehadiran + '% Hadir · ' + bobotPerilaku + '% Perilaku · ' + bobotKerapihan + '% Kerapihan';

      var activeSubObj = SUBJECTS[0];
      for (var sIdx = 0; sIdx < SUBJECTS.length; sIdx++) {
        if (SUBJECTS[sIdx].key === activeSubject) { activeSubObj = SUBJECTS[sIdx]; break; }
      }

      if (nilaiMode === 'per-tp' || nilaiMode === 'ketercapaian') {
        var subSum = 0;
        var remedialSubCount = 0;
        var tpsCur = appState.tpConfig[activeSubject] || [];
        for (var stI = 0; stI < appState.students.length; stI++) {
          var stCheck = appState.students[stI];
          subSum += Number(stCheck.grades[activeSubject]) || 0;
          var hasLow = nilaiMode === 'per-tp' && (Number((stCheck.psasGrades || {})[activeSubject]) || 0) < kktp;
          for (var tpC = 0; tpC < tpsCur.length; tpC++) {
            if ((Number((stCheck.tpGrades[activeSubject] || {})[tpsCur[tpC].id]) || 0) < kktp) {
              hasLow = true;
              break;
            }
          }
          if (hasLow) remedialSubCount++;
        }
        var subAvg = appState.students.length > 0 ? (subSum / appState.students.length).toFixed(1) : '0.0';
        var isAbsenActive = isSubjectAbsenIntegrated(activeSubject);
        var effHadirKpi = isAbsenActive ? bobotKehadiran : 0;
        var effPrKpi = isAbsenActive ? bobotPerilaku : 0;
        var effKrKpi = isAbsenActive ? bobotKerapihan : 0;
        var effTpKpi = isAbsenActive ? bobotTp : (bobotTp + bobotKehadiran + bobotPerilaku + bobotKerapihan);
        document.getElementById('kpiAvgLabel').textContent = 'Rata-rata ' + activeSubObj.short;
        document.getElementById('kpiAvgValue').textContent = subAvg;
        document.getElementById('kpiAvgSub').textContent = 'TP ' + effTpKpi + '% + PSAS ' + bobotPsas + '% + Hadir ' + effHadirKpi + '% + Sikap ' + (effPrKpi + effKrKpi) + '%';
        document.getElementById('kpiRemedialValue').textContent = remedialSubCount;
        document.getElementById('kpiRemedialSub').textContent = (nilaiMode === 'ketercapaian' ? 'Memiliki TP status R (< ' : 'Ada nilai TP/PSAS < ') + kktp + (nilaiMode === 'ketercapaian' ? ') di ' : ' di ') + activeSubObj.short;
      } else {
        var remedialAllCount = 0;
        for (var stA2 = 0; stA2 < appState.students.length; stA2++) {
          var stAll = appState.students[stA2];
          var anyLow = false;
          for (var mA = 0; mA < SUBJECTS.length; mA++) {
            if ((Number(stAll.grades[SUBJECTS[mA].key]) || 0) < kktp) { anyLow = true; break; }
          }
          if (anyLow) remedialAllCount++;
        }
        var classPred = getPredikat(Number(totalClassAvg), kktp);
        document.getElementById('kpiAvgLabel').textContent = 'Rata-rata Semua Mapel';
        document.getElementById('kpiAvgValue').textContent = totalClassAvg;
        document.getElementById('kpiAvgSub').textContent = 'Predikat ' + classPred.huruf + ' · ' + classPred.label;
        document.getElementById('kpiRemedialValue').textContent = remedialAllCount;
        document.getElementById('kpiRemedialSub').textContent = 'Siswa memiliki mapel < ' + kktp;
      }

      if (nilaiMode === 'per-tp' || nilaiMode === 'ketercapaian') {
        var subHtml = '';
        for (var sb = 0; sb < SUBJECTS.length; sb++) {
          var subItem = SUBJECTS[sb];
          var tpLen = (appState.tpConfig[subItem.key] || []).length;
          subHtml += '<button class="sub-pill' + (subItem.key === activeSubject ? ' active' : '') + '" onclick="selectSubject(\\'' + subItem.key + '\\')">' +
            subItem.short + ' (' + tpLen + ')</button>';
        }
        document.getElementById('subjectButtons').innerHTML = subHtml;
      }

      if (nilaiMode === 'per-tp') {
        var activeTps = appState.tpConfig[activeSubject] || [];
        var isAbsenSub = isSubjectAbsenIntegrated(activeSubject);
        var effHadirSub = isAbsenSub ? bobotKehadiran : 0;
        var effPrSub = isAbsenSub ? bobotPerilaku : 0;
        var effKrSub = isAbsenSub ? bobotKerapihan : 0;
        var effTpSub = isAbsenSub ? bobotTp : (bobotTp + bobotKehadiran + bobotPerilaku + bobotKerapihan);
        var descHtml = '<div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; margin-bottom:4px;">' +
          '<strong style="font-size:12px;">Daftar Tujuan Pembelajaran (TP) - ' + escapeHtml(activeSubObj.short) + ':</strong>' +
          '<span style="font-size:11.5px; font-weight:600; padding:3px 9px; border-radius:6px; border:1px solid ' +
          (isAbsenSub ? '#99f6e4; background:#f0fdfa; color:#0f766e;' : '#fde68a; background:#fffbeb; color:#92400e;') + '">' +
          (isAbsenSub ? 'Integrasi Absen &amp; Sikap: Aktif (Hadir ' + effHadirSub + '% · Sikap ' + (effPrSub + effKrSub) + '%)' : 'Integrasi Absen &amp; Sikap: Nonaktif (dialihkan ke TP ' + effTpSub + '%)') +
          '</span></div>';
        for (var td = 0; td < activeTps.length; td++) {
          var tp = activeTps[td];
          descHtml += '<div class="tp-row">' +
            '<input class="input mono" style="width:78px; padding:6px 4px; font-size:12px; font-weight:700; text-align:center; color:var(--accent);" value="' + escapeHtml(tp.kode) + '" onchange="updateTpCode(\\'' + activeSubject + '\\', \\'' + tp.id + '\\', this.value)" />' +
            '<input class="input" style="flex:1; padding:6px 10px; font-size:12px;" value="' + escapeHtml(tp.deskripsi) + '" onchange="updateTpDesc(\\'' + activeSubject + '\\', \\'' + tp.id + '\\', this.value)" />' +
            (activeTps.length > 1 ? '<button class="btn btn-danger" style="padding:5px 9px; font-size:12px;" onclick="removeTp(\\'' + tp.id + '\\')">Hapus</button>' : '') +
            '</div>';
        }
        document.getElementById('tpDescList').innerHTML = descHtml;

        var headTp = '<tr><th>No</th><th>NIS</th><th>Nama Siswa</th><th class="num">L/P</th>';
        for (var h = 0; h < activeTps.length; h++) headTp += '<th class="num">' + escapeHtml(activeTps[h].kode) + '</th>';
        headTp += '<th class="num">Rata TP</th><th class="num" style="background:#f0fdfa; color:#0f766e;">PSAS</th><th class="num">Nilai Akhir</th><th>Predikat</th><th class="num">Kehadiran</th><th>Perilaku</th><th>Kerapihan</th><th class="num">Aksi</th></tr>';
        document.getElementById('nilaiHead').innerHTML = headTp;

        var bodyTp = '';
        for (var r = 0; r < filtered.length; r++) {
          var st = filtered[r];
          var finalSub = Number(st.grades[activeSubject]) || 0;
          var rataTp = calcTpAvgFor(st, activeSubject);
          var psasVal = Number((st.psasGrades || {})[activeSubject]);
          if (isNaN(psasVal)) psasVal = finalSub;
          var predSub = getPredikat(finalSub, kktp);
          var attRateTp = calcAttendanceRate(st, hariEfektif);
          bodyTp += '<tr><td class="mono">' + (r + 1) + '</td><td class="mono">' + escapeHtml(st.nis) + '</td>' +
            '<td style="font-weight:600; white-space:nowrap;">' + escapeHtml(st.nama) + '</td><td class="num">' + escapeHtml(st.jenisKelamin) + '</td>';
          for (var cTp = 0; cTp < activeTps.length; cTp++) {
            var tpId = activeTps[cTp].id;
            var valTp = Number((st.tpGrades[activeSubject] || {})[tpId]) || 0;
            bodyTp += '<td class="num"><input type="number" min="0" max="100" data-cell="tp-' + escapeHtml(st.id) + '-' + escapeHtml(tpId) + '" class="score-input' + (valTp < kktp ? ' score-low' : '') + '" value="' + valTp + '" onfocus="this.select()" oninput="handleLiveTpInput(\\'' + st.id + '\\', \\'' + activeSubject + '\\', \\'' + tpId + '\\', this)" onchange="updateTpGrade(\\'' + st.id + '\\', \\'' + activeSubject + '\\', \\'' + tpId + '\\', this.value)" /></td>';
          }
          bodyTp += '<td class="num mono" id="rtp-' + escapeHtml(st.id) + '" style="color:#475569;">' + rataTp.toFixed(1) + '</td>' +
            '<td class="num"><input type="number" min="0" max="100" data-cell="psas-' + escapeHtml(st.id) + '" class="score-input psas-input' + (psasVal < kktp ? ' score-low' : '') + '" value="' + psasVal + '" onfocus="this.select()" oninput="handleLivePsasInput(\\'' + st.id + '\\', \\'' + activeSubject + '\\', this)" onchange="updatePsasGrade(\\'' + st.id + '\\', \\'' + activeSubject + '\\', this.value)" /></td>' +
            '<td class="num mono" id="fin-' + escapeHtml(st.id) + '" style="font-weight:700; color:#0f766e;">' + finalSub + '</td>' +
            '<td id="prd-' + escapeHtml(st.id) + '" style="white-space:nowrap;">' + predSub.huruf + ' · ' + predSub.label + '</td>' +
            '<td class="num mono" style="font-weight:600; color:' + (attRateTp < 85 ? '#b45309' : '#0f766e') + ';">' + attRateTp.toFixed(1) + '%</td>' +
            '<td>' + buildAttitudeSelect(st.id, 'perilaku', st.perilaku) + '</td>' +
            '<td>' + buildAttitudeSelect(st.id, 'kerapihan', st.kerapihan) + '</td>' +
            '<td class="num"><button class="btn btn-danger" style="padding:4px 8px; font-size:12px;" onclick="deleteStudent(\\'' + st.id + '\\')">Hapus</button></td></tr>';
        }
        document.getElementById('nilaiBody').innerHTML = bodyTp;
        if (appState.students.length > 0) {
          var footTp = '<tr style="background:#f8fafc; font-weight:600;"><td colspan="4">Rata-rata Kelas (' + escapeHtml(activeSubObj.short) + ')</td>';
          for (var fTp = 0; fTp < activeTps.length; fTp++) {
            var tpSumC = 0;
            for (var sC = 0; sC < appState.students.length; sC++) {
              tpSumC += Number((appState.students[sC].tpGrades[activeSubject] || {})[activeTps[fTp].id]) || 0;
            }
            footTp += '<td class="num mono">' + (tpSumC / appState.students.length).toFixed(1) + '</td>';
          }
          var sumRataTpAll = 0, sumPsasAll = 0, sumFinalAll = 0, sumAttAll = 0;
          for (var sD = 0; sD < appState.students.length; sD++) {
            var stD = appState.students[sD];
            sumRataTpAll += calcTpAvgFor(stD, activeSubject);
            var pv = Number((stD.psasGrades || {})[activeSubject]);
            sumPsasAll += isNaN(pv) ? (Number(stD.grades[activeSubject]) || 0) : pv;
            sumFinalAll += Number(stD.grades[activeSubject]) || 0;
            sumAttAll += calcAttendanceRate(stD, hariEfektif);
          }
          var nSt = appState.students.length;
          footTp += '<td class="num mono">' + (sumRataTpAll / nSt).toFixed(1) + '</td>' +
            '<td class="num mono" style="background:#f0fdfa; color:#0f766e;">' + (sumPsasAll / nSt).toFixed(1) + '</td>' +
            '<td class="num mono" style="color:#0f766e;">' + (sumFinalAll / nSt).toFixed(1) + '</td>' +
            '<td style="color:#64748b; font-weight:400;">' + effTpSub + '% TP + ' + bobotPsas + '% PSAS + ' + effHadirSub + '% Hadir</td>' +
            '<td class="num mono" style="color:#0f766e;">' + (sumAttAll / nSt).toFixed(1) + '%</td>' +
            '<td style="color:#64748b; font-weight:400;">' + effPrSub + '%</td>' +
            '<td style="color:#64748b; font-weight:400;">' + effKrSub + '%</td><td></td></tr>';
          document.getElementById('nilaiFoot').innerHTML = footTp;
        } else {
          document.getElementById('nilaiFoot').innerHTML = '';
        }
      } else if (nilaiMode === 'ketercapaian') {
        var ketTps = appState.tpConfig[activeSubject] || [];
        var headKet = '<tr class="thead-erapor"><th rowspan="2">NO</th><th rowspan="2">NISN</th><th rowspan="2" style="text-align:left; min-width:210px;">NAMA SISWA</th><th rowspan="2">NILAI RAPOR</th>' +
          '<th colspan="' + Math.max(1, ketTps.length) + '">TINGKAT KETERCAPAIAN TP</th><th rowspan="2">VALIDASI NILAI</th></tr><tr class="thead-erapor">';
        for (var kh = 0; kh < ketTps.length; kh++) {
          headKet += '<th class="mono" title="' + escapeHtml(ketTps[kh].deskripsi) + '">' + escapeHtml(ketTps[kh].kode) + '</th>';
        }
        headKet += '</tr>';
        document.getElementById('nilaiHead').innerHTML = headKet;

        var bodyKet = '';
        for (var kr = 0; kr < filtered.length; kr++) {
          var stK = filtered[kr];
          var raporScore = Number(stK.grades[activeSubject]) || 0;
          var validFlag = raporScore >= 0 && raporScore <= 100;
          bodyKet += '<tr><td class="num mono">' + (kr + 1) + '</td><td class="mono">' + escapeHtml(stK.nisn) + '</td>' +
            '<td style="font-weight:600; white-space:nowrap;">' + escapeHtml(stK.nama) + '</td>' +
            '<td class="num mono" style="font-weight:700; color:' + (raporScore < kktp ? '#b91c1c' : '#0f766e') + ';">' + raporScore + '</td>';
          for (var kt = 0; kt < ketTps.length; kt++) {
            var kTpVal = Number((stK.tpGrades[activeSubject] || {})[ketTps[kt].id]);
            if (isNaN(kTpVal)) kTpVal = raporScore;
            if (kTpVal < 0 || kTpVal > 100) validFlag = false;
            var isT = kTpVal >= kktp;
            bodyKet += '<td class="num" title="' + escapeHtml(ketTps[kt].kode) + ': ' + kTpVal + ' (' + (isT ? 'Lulus' : 'Tidak Lulus') + ')">' +
              '<span class="mono ' + (isT ? 'badge-t' : 'badge-r') + '">' + (isT ? 'T' : 'R') + '</span></td>';
          }
          bodyKet += '<td class="num"><span class="badge-valid">' + (validFlag ? 'Valid' : 'Cek Nilai') + '</span></td></tr>';
        }
        document.getElementById('nilaiBody').innerHTML = bodyKet;

        if (appState.students.length > 0) {
          var footKet = '<tr style="background:#f8fafc; font-weight:600;"><td colspan="3">Rekap Ketercapaian (' + escapeHtml(activeSubObj.short) + ')</td>' +
            '<td class="num mono" style="color:#0f766e;">' + subAvg + '</td>';
          for (var fk = 0; fk < ketTps.length; fk++) {
            var cntT = 0;
            for (var sk = 0; sk < appState.students.length; sk++) {
              var stFk = appState.students[sk];
              var vFk = Number((stFk.tpGrades[activeSubject] || {})[ketTps[fk].id]);
              if (isNaN(vFk)) vFk = Number(stFk.grades[activeSubject]) || 0;
              if (vFk >= kktp) cntT++;
            }
            var cntR = appState.students.length - cntT;
            footKet += '<td class="num mono" style="font-size:11px;"><span style="color:#047857;">' + cntT + 'T</span>/<span style="color:' + (cntR > 0 ? '#b91c1c' : '#94a3b8') + ';">' + cntR + 'R</span></td>';
          }
          footKet += '<td class="num" style="color:#64748b; font-weight:400;">' + appState.students.length + ' siswa</td></tr>';
          document.getElementById('nilaiFoot').innerHTML = footKet;
        } else {
          document.getElementById('nilaiFoot').innerHTML = '';
        }
      } else {
        var headRekap = '<tr><th>No</th><th>NIS</th><th>Nama Siswa</th><th class="num">L/P</th>';
        for (var hs = 0; hs < SUBJECTS.length; hs++) headRekap += '<th class="num">' + SUBJECTS[hs].short + '</th>';
        headRekap += '<th class="num">Jumlah</th><th class="num">Rata2</th><th>Predikat</th><th class="num">Kehadiran</th><th>Perilaku</th><th>Kerapihan</th><th class="num">Aksi</th></tr>';
        document.getElementById('nilaiHead').innerHTML = headRekap;

        var bodyHtml = '';
        for (var i = 0; i < filtered.length; i++) {
          var stR = filtered[i];
          var sum = calcSum(stR);
          var avg = calcAvg(stR);
          var pred = getPredikat(avg, kktp);
          var attRateR = calcAttendanceRate(stR, hariEfektif);
          bodyHtml += '<tr><td class="mono">' + (i + 1) + '</td><td class="mono">' + escapeHtml(stR.nis) + '</td>' +
            '<td style="font-weight:600; white-space:nowrap;">' + escapeHtml(stR.nama) + '</td><td class="num">' + escapeHtml(stR.jenisKelamin) + '</td>';
          for (var j = 0; j < SUBJECTS.length; j++) {
            var val = Number(stR.grades[SUBJECTS[j].key]) || 0;
            bodyHtml += '<td class="num mono' + (val < kktp ? ' score-low' : '') + '" style="font-weight:600;">' + val + '</td>';
          }
          bodyHtml += '<td class="num mono" style="font-weight:600;">' + sum + '</td>' +
            '<td class="num mono" style="font-weight:700; color:#0f766e;">' + avg.toFixed(1) + '</td>' +
            '<td style="white-space:nowrap;">' + pred.huruf + ' · ' + pred.label + '</td>' +
            '<td class="num mono" style="font-weight:600; color:' + (attRateR < 85 ? '#b45309' : '#0f766e') + ';">' + attRateR.toFixed(1) + '%</td>' +
            '<td>' + buildAttitudeSelect(stR.id, 'perilaku', stR.perilaku) + '</td>' +
            '<td>' + buildAttitudeSelect(stR.id, 'kerapihan', stR.kerapihan) + '</td>' +
            '<td class="num"><button class="btn btn-danger" style="padding:4px 8px; font-size:12px;" onclick="deleteStudent(\\'' + stR.id + '\\')">Hapus</button></td></tr>';
        }
        document.getElementById('nilaiBody').innerHTML = bodyHtml;
        if (appState.students.length > 0) {
          var footR = '<tr style="background:#f8fafc; font-weight:600;"><td colspan="4">Rata-rata Kelas</td>';
          for (var fs = 0; fs < SUBJECTS.length; fs++) {
            var mkF = SUBJECTS[fs].key;
            var sSub = 0;
            for (var si2 = 0; si2 < appState.students.length; si2++) sSub += Number(appState.students[si2].grades[mkF]) || 0;
            footR += '<td class="num mono">' + (sSub / appState.students.length).toFixed(1) + '</td>';
          }
          var totSum = 0, totAtt = 0;
          for (var si3 = 0; si3 < appState.students.length; si3++) {
            totSum += calcSum(appState.students[si3]);
            totAtt += calcAttendanceRate(appState.students[si3], hariEfektif);
          }
          var nR = appState.students.length;
          footR += '<td class="num mono">' + Math.round(totSum / nR) + '</td>' +
            '<td class="num mono" style="color:#0f766e;">' + totalClassAvg + '</td>' +
            '<td style="color:#64748b; font-weight:400;">' + bobotTp + '% TP + ' + bobotPsas + '% PSAS + ' + bobotKehadiran + '% Hadir</td>' +
            '<td class="num mono" style="color:#0f766e;">' + (totAtt / nR).toFixed(1) + '%</td>' +
            '<td style="color:#64748b; font-weight:400;">' + bobotPerilaku + '%</td>' +
            '<td style="color:#64748b; font-weight:400;">' + bobotKerapihan + '%</td><td></td></tr>';
          document.getElementById('nilaiFoot').innerHTML = footR;
        } else {
          document.getElementById('nilaiFoot').innerHTML = '';
        }
      }

      // Render Absensi & Sikap
      var absList = normalizeAbsenSubjects(s.absenIntegratedSubjects);
      var totalNonAkadW = bobotKehadiran + bobotPerilaku + bobotKerapihan;
      var absCountEl = document.getElementById('absenSubjectsCount');
      if (absCountEl) absCountEl.textContent = absList.length + ' dari ' + SUBJECTS.length + ' mapel terintegrasi (Hadir ' + bobotKehadiran + '% + Sikap ' + (bobotPerilaku + bobotKerapihan) + '%)';
      var absGridEl = document.getElementById('absenSubjectsGrid');
      if (absGridEl) {
        var gridHtml = '';
        for (var ab = 0; ab < SUBJECTS.length; ab++) {
          var abSub = SUBJECTS[ab];
          var isChecked = absList.indexOf(abSub.key) !== -1;
          gridHtml += '<label style="display:flex; align-items:center; gap:8px; padding:7px 10px; border-radius:8px; cursor:pointer; font-size:12px; border:1px solid ' +
            (isChecked ? '#99f6e4; background:#f0fdfa; color:#0f766e;' : '#e2e8f0; background:#ffffff; color:#475569;') + '">' +
            '<input type="checkbox" ' + (isChecked ? 'checked ' : '') + 'onchange="toggleAbsenSubject(\\'' + abSub.key + '\\')" />' +
            '<span style="font-weight:600; flex:1;">' + escapeHtml(abSub.short) + '</span>' +
            '<span class="mono" style="font-size:10.5px;">' + (isChecked ? totalNonAkadW + '%' : '0%') + '</span>' +
            '</label>';
        }
        absGridEl.innerHTML = gridHtml;
      }

      var absHtml = '';
      for (var a = 0; a < filtered.length; a++) {
        var stA = filtered[a];
        var sakit = Number(stA.attendance.sakit) || 0;
        var izin = Number(stA.attendance.izin) || 0;
        var alpa = Number(stA.attendance.alpa) || 0;
        var totAbs = sakit + izin + alpa;
        var hadir = Math.max(0, hariEfektif - totAbs);
        var pct = hariEfektif > 0 ? ((hadir / hariEfektif) * 100).toFixed(1) : '100.0';
        absHtml += '<tr><td class="mono">' + (a + 1) + '</td><td class="mono">' + escapeHtml(stA.nis) + '</td>' +
          '<td style="font-weight:600;">' + escapeHtml(stA.nama) + '</td><td class="num">' + escapeHtml(stA.jenisKelamin) + '</td>' +
          '<td class="num"><input type="number" min="0" data-cell="att-sakit-' + escapeHtml(stA.id) + '" class="score-input" value="' + sakit + '" onfocus="this.select()" onchange="updateAttendance(\\'' + stA.id + '\\', \\'sakit\\', this.value)" /></td>' +
          '<td class="num"><input type="number" min="0" data-cell="att-izin-' + escapeHtml(stA.id) + '" class="score-input" value="' + izin + '" onfocus="this.select()" onchange="updateAttendance(\\'' + stA.id + '\\', \\'izin\\', this.value)" /></td>' +
          '<td class="num"><input type="number" min="0" data-cell="att-alpa-' + escapeHtml(stA.id) + '" class="score-input' + (alpa > 0 ? ' score-low' : '') + '" value="' + alpa + '" onfocus="this.select()" onchange="updateAttendance(\\'' + stA.id + '\\', \\'alpa\\', this.value)" /></td>' +
          '<td class="num mono" style="font-weight:600;">' + hadir + '</td>' +
          '<td class="num mono" style="font-weight:700; color:#0f766e;">' + pct + '%</td>' +
          '<td>' + buildAttitudeSelect(stA.id, 'perilaku', stA.perilaku) + '</td>' +
          '<td>' + buildAttitudeSelect(stA.id, 'kerapihan', stA.kerapihan) + '</td></tr>';
      }
      document.getElementById('absensiBody').innerHTML = absHtml;

      var sel = document.getElementById('raporStudentSelect');
      var prevVal = sel.value;
      var optHtml = '';
      for (var rr = 0; rr < appState.students.length; rr++) {
        optHtml += '<option value="' + appState.students[rr].id + '">' + (rr + 1) + '. ' + escapeHtml(appState.students[rr].nama) + '</option>';
      }
      sel.innerHTML = optHtml;
      if (prevVal) sel.value = prevVal;
      renderRapor();

      if (activeCell) {
        var restoreEl = document.querySelector('[data-cell="' + activeCell + '"]');
        if (restoreEl) {
          restoreEl.focus();
          if (restoreEl.select) restoreEl.select();
        }
      }
    }

    function renderRapor() {
      var printAll = document.getElementById('printAllCheckbox').checked;
      var showTp = document.getElementById('showTpRaporCheckbox').checked;
      var selectedId = document.getElementById('raporStudentSelect').value;
      var targets = printAll ? appState.students : appState.students.filter(function(s) { return s.id === selectedId; });
      if (!printAll && targets.length === 0 && appState.students.length > 0) targets = [appState.students[0]];
      var s = appState.settings;
      var kktp = Number(s.kktp) || 75;
      var hariEfektif = Number(s.hariEfektif) || 112;
      var html = '';

      for (var t = 0; t < targets.length; t++) {
        var st = targets[t];
        var hadirHari = calcPresentDays(st, hariEfektif);
        var hadirPct = calcAttendanceRate(st, hariEfektif).toFixed(1);
        var rowsHtml = '';
        for (var i = 0; i < SUBJECTS.length; i++) {
          var sub = SUBJECTS[i];
          var val = Number(st.grades[sub.key]) || 0;
          var psasVal = Number((st.psasGrades || {})[sub.key]);
          if (isNaN(psasVal)) psasVal = val;
          var pred = getPredikat(val, kktp);
          var tps = appState.tpConfig[sub.key] || [];
          var tpScores = (st.tpGrades || {})[sub.key] || {};
          var tpLine = showTp && tps.length > 0
            ? '<div style="font-size:10px; color:#475569; margin-top:3px;" class="mono">' +
              tps.map(function(tp) { return tp.kode + ': ' + (tpScores[tp.id] !== undefined ? tpScores[tp.id] : val); }).join(' · ') +
              ' · PSAS: ' + psasVal + '</div>'
            : '';

          rowsHtml += '<tr><td style="text-align:center;">' + (i + 1) + '</td>' +
            '<td><strong>' + escapeHtml(sub.full) + '</strong>' + tpLine + '</td>' +
            '<td class="mono" style="text-align:center; font-weight:700;">' + val + '</td>' +
            '<td style="text-align:center;">' + pred.huruf + ' (' + pred.label + ')</td>' +
            '<td>' + escapeHtml(getDesc(sub.full, val, st.nama, kktp, tps, tpScores)) + '</td></tr>';
        }

        html += '<div class="rapor-sheet">' +
          '<div class="rapor-header"><h2>Laporan Hasil Belajar (Rapor) Siswa Sekolah Dasar</h2>' +
          '<div style="font-size:13px; font-weight:600; margin-top:4px;">' + escapeHtml(s.namaSekolah) + ' (NPSN: ' + escapeHtml(s.npsn) + ')</div>' +
          '<div style="font-size:11.5px; color:#475569;">' + escapeHtml(s.alamatSekolah) + '</div></div>' +
          '<div class="rapor-meta-grid">' +
            '<div class="rapor-meta-row"><span>Nama Peserta Didik</span><span>:</span><strong>' + escapeHtml(st.nama) + '</strong></div>' +
            '<div class="rapor-meta-row"><span>Kelas / Fase</span><span>:</span><span>' + escapeHtml(s.kelas) + ' / ' + escapeHtml(s.fase) + '</span></div>' +
            '<div class="rapor-meta-row"><span>NIS / NISN</span><span>:</span><span class="mono">' + escapeHtml(st.nis) + ' / ' + escapeHtml(st.nisn) + '</span></div>' +
            '<div class="rapor-meta-row"><span>Semester</span><span>:</span><span>' + escapeHtml(s.semester) + '</span></div>' +
            '<div class="rapor-meta-row"><span>Jenis Kelamin</span><span>:</span><span>' + (st.jenisKelamin === 'P' ? 'Perempuan' : 'Laki-laki') + '</span></div>' +
            '<div class="rapor-meta-row"><span>Tahun Ajaran</span><span>:</span><span>' + escapeHtml(s.tahunAjaran) + '</span></div>' +
          '</div>' +
          '<table class="rapor-table"><thead><tr><th style="width:34px;">No</th><th style="width:210px;">Mata Pelajaran</th><th style="width:65px;">Nilai Akhir</th><th style="width:110px;">Predikat</th><th>Capaian Kompetensi</th></tr></thead><tbody>' + rowsHtml + '</tbody></table>' +
          '<div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:12px; margin-bottom:14px;">' +
            '<table class="rapor-table" style="margin:0;"><thead><tr><th colspan="2">Ketidakhadiran</th></tr></thead><tbody>' +
              '<tr><td>Sakit</td><td class="mono" style="width:70px; text-align:center;">' + (st.attendance.sakit || 0) + ' hr</td></tr>' +
              '<tr><td>Izin</td><td class="mono" style="text-align:center;">' + (st.attendance.izin || 0) + ' hr</td></tr>' +
              '<tr><td>Tanpa Ket.</td><td class="mono" style="text-align:center;">' + (st.attendance.alpa || 0) + ' hr</td></tr>' +
              '<tr><td style="font-weight:600; background:#f8fafc;">Hadir (' + hadirHari + '/' + hariEfektif + ')</td><td class="mono" style="text-align:center; font-weight:700; color:#0f766e; background:#f8fafc;">' + hadirPct + '%</td></tr>' +
            '</tbody></table>' +
            '<table class="rapor-table" style="margin:0;"><thead><tr><th colspan="2">Sikap &amp; Kebiasaan</th></tr></thead><tbody>' +
              '<tr><td>Perilaku</td><td style="text-align:center; font-weight:600;">' + escapeHtml(normalizeAttitude(st.perilaku)) + '</td></tr>' +
              '<tr><td>Kerapihan</td><td style="text-align:center; font-weight:600;">' + escapeHtml(normalizeAttitude(st.kerapihan)) + '</td></tr>' +
            '</tbody></table>' +
            '<table class="rapor-table" style="margin:0;"><thead><tr><th>Ekstrakurikuler</th><th>Predikat</th></tr></thead><tbody>' +
              '<tr><td>' + escapeHtml(st.ekstrakurikuler || 'Pramuka') + '</td><td style="text-align:center;">' + escapeHtml(st.predikatEkskul || 'Baik') + '</td></tr>' +
            '</tbody></table>' +
          '</div>' +
          '<table class="rapor-table"><thead><tr><th style="text-align:left;">Catatan Wali Kelas</th></tr></thead><tbody><tr><td style="padding:8px 10px;">' + escapeHtml(st.catatanWali || '-') + '</td></tr></tbody></table>' +
          '<div class="sign-grid">' +
            '<div><div>Mengetahui,</div><div>Orang Tua / Wali Murid</div><div class="sign-space"></div><div>( .................................... )</div></div>' +
            '<div><div>' + escapeHtml(s.kota) + ', ' + escapeHtml(s.tanggalRapor) + '</div><div>Wali Kelas ' + escapeHtml(s.kelas) + '</div><div class="sign-space"></div><div style="font-weight:700; text-decoration:underline;">' + escapeHtml(s.waliKelas) + '</div><div>NIP. ' + escapeHtml(s.nipWaliKelas) + '</div></div>' +
          '</div>' +
          '<div style="text-align:center; margin-top:18px; font-size:12.5px;"><div>Mengetahui, Kepala Sekolah</div><div class="sign-space"></div><div style="font-weight:700; text-decoration:underline;">' + escapeHtml(s.kepalaSekolah) + '</div><div>NIP. ' + escapeHtml(s.nipKepalaSekolah) + '</div></div>' +
        '</div>';
      }
      document.getElementById('raporContainer').innerHTML = html || '<div class="card" style="padding:32px; text-align:center;">Belum ada data siswa.</div>';
    }

    function exportExcel() {
      if (typeof XLSX === 'undefined') { showToast('Library Excel sedang dimuat...'); return; }
      var s = appState.settings;
      var kktp = Number(s.kktp) || 75;
      var hariEfektif = Number(s.hariEfektif) || 112;
      var w = getNormalizedWeights();
      var wb = XLSX.utils.book_new();

      // Sheet 1: Daftar Nilai Rekap
      var nilaiHeader = ['No', 'NIS', 'NISN', 'Nama Siswa', 'L/P', 'Agama', 'PKN', 'B. Indonesia', 'Matematika', 'IPAS', 'Seni', 'PJOK', 'B. Inggris', 'B. Sunda', 'Kokurikuler', 'Jumlah', 'Rata-rata', 'Predikat', 'Kehadiran (%)', 'Perilaku', 'Kerapihan'];
      var nilaiRows = [['DAFTAR NILAI REKAP - ' + s.namaSekolah], ['Kelas: ' + s.kelas + ' | Semester: ' + s.semester + ' | Bobot: ' + w.bobotTp + '% TP + ' + w.bobotPsas + '% PSAS + ' + w.bobotKehadiran + '% Kehadiran + ' + w.bobotPerilaku + '% Perilaku + ' + w.bobotKerapihan + '% Kerapihan'], [], nilaiHeader];
      for (var i = 0; i < appState.students.length; i++) {
        var st = appState.students[i];
        var sum = calcSum(st);
        var avg = Number(calcAvg(st).toFixed(2));
        var pred = getPredikat(avg, kktp);
        var hadirPctEx = Number(calcAttendanceRate(st, hariEfektif).toFixed(1));
        nilaiRows.push([i + 1, st.nis, st.nisn, st.nama, st.jenisKelamin,
          st.grades.agama, st.grades.pkn, st.grades.bindo, st.grades.matematika, st.grades.ipas,
          st.grades.seni, st.grades.pjok, st.grades.binggris, st.grades.bsunda, st.grades.kokurikuler,
          sum, avg, pred.huruf + ' (' + pred.label + ')', hadirPctEx, normalizeAttitude(st.perilaku), normalizeAttitude(st.kerapihan)]);
      }
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(nilaiRows), 'Daftar Nilai');

      // Sheet 2: Nilai TP & PSAS
      var maxTp = 1;
      for (var m = 0; m < SUBJECTS.length; m++) {
        var len = (appState.tpConfig[SUBJECTS[m].key] || []).length;
        if (len > maxTp) maxTp = len;
      }
      var tpHead = ['No', 'NIS', 'Nama Siswa', 'Mata Pelajaran'];
      for (var t = 1; t <= maxTp; t++) tpHead.push('TP ' + t);
      tpHead.push('Rata TP', 'PSAS', 'Integrasi Absen', 'Kehadiran (%)', 'Perilaku', 'Kerapihan', 'Nilai Akhir');
      var tpRows = [['RINCIAN NILAI TP & PSAS - ' + s.namaSekolah], ['Bobot: ' + w.bobotTp + '% TP + ' + w.bobotPsas + '% PSAS + ' + w.bobotKehadiran + '% Kehadiran (jika aktif) + ' + w.bobotPerilaku + '% Perilaku + ' + w.bobotKerapihan + '% Kerapihan'], tpHead];
      var rNum = 1;
      for (var ms = 0; ms < SUBJECTS.length; ms++) {
        var sub = SUBJECTS[ms];
        var tps = appState.tpConfig[sub.key] || [];
        var isSubAbsenEx = isSubjectAbsenIntegrated(sub.key);
        for (var si = 0; si < appState.students.length; si++) {
          var stTp = appState.students[si];
          var rowArr = [rNum++, stTp.nis, stTp.nama, sub.full];
          for (var c = 0; c < maxTp; c++) {
            rowArr.push(c < tps.length ? ((stTp.tpGrades[sub.key] || {})[tps[c].id] || 0) : '');
          }
          var rataTpVal = Number(calcTpAvgFor(stTp, sub.key).toFixed(1));
          var psasVal = (stTp.psasGrades || {})[sub.key] !== undefined ? stTp.psasGrades[sub.key] : stTp.grades[sub.key];
          var attPctEx2 = Number(calcAttendanceRate(stTp, hariEfektif).toFixed(1));
          rowArr.push(rataTpVal, psasVal, isSubAbsenEx ? ('Ya (Hadir ' + w.bobotKehadiran + '% + Sikap ' + (w.bobotPerilaku + w.bobotKerapihan) + '%)') : 'Tidak (0%)', attPctEx2, normalizeAttitude(stTp.perilaku), normalizeAttitude(stTp.kerapihan), stTp.grades[sub.key]);
          tpRows.push(rowArr);
        }
      }
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(tpRows), 'Nilai TP & PSAS');

      // Sheet 3: Nilai PSAS 10 Mapel
      var psasHeader = ['No', 'NIS', 'Nama Siswa', 'L/P', 'Agama', 'PKN', 'B. Indonesia', 'Matematika', 'IPAS', 'Seni', 'PJOK', 'B. Inggris', 'B. Sunda', 'Kokurikuler'];
      var psasRows = [['REKAP NILAI PSAS - ' + s.namaSekolah], [], psasHeader];
      for (var p = 0; p < appState.students.length; p++) {
        var stP = appState.students[p];
        var gp = stP.psasGrades || stP.grades;
        psasRows.push([p + 1, stP.nis, stP.nama, stP.jenisKelamin,
          gp.agama, gp.pkn, gp.bindo, gp.matematika, gp.ipas,
          gp.seni, gp.pjok, gp.binggris, gp.bsunda, gp.kokurikuler]);
      }
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(psasRows), 'Nilai PSAS');

      // Sheet 4: Absensi & Sikap
      var absHeader = ['No', 'NIS', 'Nama Siswa', 'L/P', 'Sakit', 'Izin', 'Alpa', 'Total Absen', 'Hari Efektif', 'Total Hadir', 'Kehadiran (%)', 'Perilaku', 'Kerapihan'];
      var absRows = [['REKAP ABSENSI & SIKAP SISWA - ' + s.namaSekolah], ['Hari Efektif: ' + hariEfektif + ' hari'], [], absHeader];
      for (var j = 0; j < appState.students.length; j++) {
        var stA = appState.students[j];
        var totAbs = (stA.attendance.sakit || 0) + (stA.attendance.izin || 0) + (stA.attendance.alpa || 0);
        var hadir = Math.max(0, hariEfektif - totAbs);
        var pct = hariEfektif > 0 ? Number(((hadir / hariEfektif) * 100).toFixed(1)) : 100;
        absRows.push([j + 1, stA.nis, stA.nama, stA.jenisKelamin, stA.attendance.sakit, stA.attendance.izin, stA.attendance.alpa, totAbs, hariEfektif, hadir, pct, normalizeAttitude(stA.perilaku), normalizeAttitude(stA.kerapihan)]);
      }
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(absRows), 'Absensi & Sikap');

      // Sheet 5: Ketercapaian TP (T / R)
      var ketHead = ['No', 'NISN', 'Nama Siswa', 'Mata Pelajaran', 'Nilai Rapor'];
      for (var tk = 1; tk <= maxTp; tk++) ketHead.push('TP ' + tk);
      ketHead.push('Jumlah T', 'Jumlah R', 'Validasi Nilai');
      var ketRows = [['REKAP KETERCAPAIAN TP (T = LULUS >= ' + kktp + ', R = TIDAK LULUS < ' + kktp + ') - ' + s.namaSekolah], [], ketHead];
      var kNum = 1;
      for (var mk2 = 0; mk2 < SUBJECTS.length; mk2++) {
        var subK = SUBJECTS[mk2];
        var tpsK = appState.tpConfig[subK.key] || [];
        for (var sk2 = 0; sk2 < appState.students.length; sk2++) {
          var stKet = appState.students[sk2];
          var valRapor = stKet.grades[subK.key] || 0;
          var kRow = [kNum++, stKet.nisn, stKet.nama, subK.full, valRapor];
          var cntT2 = 0, cntR2 = 0;
          for (var ck = 0; ck < maxTp; ck++) {
            if (ck < tpsK.length) {
              var tpScoreK = Number((stKet.tpGrades[subK.key] || {})[tpsK[ck].id]);
              if (isNaN(tpScoreK)) tpScoreK = valRapor;
              if (tpScoreK >= kktp) { kRow.push('T'); cntT2++; } else { kRow.push('R'); cntR2++; }
            } else {
              kRow.push('');
            }
          }
          kRow.push(cntT2, cntR2, 'Valid');
          ketRows.push(kRow);
        }
      }
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(ketRows), 'Ketercapaian TP (T-R)');

      XLSX.writeFile(wb, 'Daftar_Nilai_TP_PSAS_Absensi_SD.xlsx');
      showToast('File Excel (.xlsx) berhasil diunduh.');
    }

    function exportERaporExcel() {
      if (typeof XLSX === 'undefined') { showToast('Library Excel sedang dimuat...'); return; }
      var s = appState.settings;
      var kktp = Number(s.kktp) || 75;
      var subObj = SUBJECTS[0];
      for (var i = 0; i < SUBJECTS.length; i++) {
        if (SUBJECTS[i].key === activeSubject) { subObj = SUBJECTS[i]; break; }
      }
      var tps = appState.tpConfig[activeSubject] || [];
      var row1 = ['NO', 'NISN', 'NAMA SISWA', 'NILAI RAPOR', 'TINGKAT KETERCAPAIAN TP'];
      for (var k = 1; k < tps.length; k++) row1.push('');
      row1.push('VALIDASI NILAI');
      var row2 = ['', '', '', ''];
      for (var t = 0; t < tps.length; t++) row2.push(tps[t].kode);
      row2.push('');

      var aoa = [
        ['FORMAT IMPORT NILAI RAPOR ' + subObj.full.toUpperCase() + ' , KELAS ' + String(s.kelas || '').toUpperCase()],
        [],
        row1,
        row2
      ];
      for (var stIdx = 0; stIdx < appState.students.length; stIdx++) {
        var st = appState.students[stIdx];
        var valRapor = Number(st.grades[activeSubject]) || 0;
        var outRow = [stIdx + 1, st.nisn, st.nama, valRapor];
        for (var j = 0; j < tps.length; j++) {
          var vTp = Number((st.tpGrades[activeSubject] || {})[tps[j].id]);
          if (isNaN(vTp)) vTp = valRapor;
          outRow.push(vTp >= kktp ? 'T' : 'R');
        }
        outRow.push('Valid');
        aoa.push(outRow);
      }

      var wb = XLSX.utils.book_new();
      var ws = XLSX.utils.aoa_to_sheet(aoa);
      var tpEndCol = 4 + Math.max(1, tps.length) - 1;
      var validCol = tpEndCol + 1;
      ws['!merges'] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: validCol } },
        { s: { r: 2, c: 0 }, e: { r: 3, c: 0 } },
        { s: { r: 2, c: 1 }, e: { r: 3, c: 1 } },
        { s: { r: 2, c: 2 }, e: { r: 3, c: 2 } },
        { s: { r: 2, c: 3 }, e: { r: 3, c: 3 } },
        { s: { r: 2, c: 4 }, e: { r: 2, c: tpEndCol } },
        { s: { r: 2, c: validCol }, e: { r: 3, c: validCol } }
      ];
      XLSX.utils.book_append_sheet(wb, ws, 'Worksheet');
      var safeClass = String(s.kelas || 'Kelas').replace(/[^a-zA-Z0-9_-]/g, '_');
      var safeSub = subObj.full.replace(/[^a-zA-Z0-9_-]/g, '_');
      XLSX.writeFile(wb, 'f_nilai_' + safeClass + '_' + safeSub + '.xlsx');
      showToast('Format e-Rapor ' + subObj.short + ' berhasil diunduh.');
    }

    window.onload = loadData;
  </script>
</body>
</html>`;
