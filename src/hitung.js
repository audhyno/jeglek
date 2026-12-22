// Semua hitungan listrik. Tidak menyentuh tampilan, supaya bisa diuji sendiri.

// Tarif rumah tangga triwulan IV 2026. Ditinjau pemerintah tiap tiga bulan, jadi bisa diubah di layar.
export const TARIF_SAMPAI = '2026-12-31';
export const GOLONGAN = [
  { id: '450', nama: '450 VA subsidi', va: 450, mcb: 2, tarif: 415 },
  { id: '900s', nama: '900 VA subsidi', va: 900, mcb: 4, tarif: 605 },
  { id: '900', nama: '900 VA', va: 900, mcb: 4, tarif: 1352 },
  { id: '1300', nama: '1.300 VA', va: 1300, mcb: 6, tarif: 1444.7 },
  { id: '2200', nama: '2.200 VA', va: 2200, mcb: 10, tarif: 1444.7 },
  { id: '3500', nama: '3.500 VA', va: 3500, mcb: 16, tarif: 1699.53 },
  { id: '4400', nama: '4.400 VA', va: 4400, mcb: 20, tarif: 1699.53 },
  { id: '5500', nama: '5.500 VA', va: 5500, mcb: 25, tarif: 1699.53 },
];
export const RUANG = { teras: 'Teras', tamu: 'Ruang tamu', dapur: 'Dapur', mandi: 'Kamar mandi', kamar: 'Kamar tidur', kerja: 'Ruang kerja', luar: 'Halaman' };

// watt: daya saat menyala. pf: faktor daya. porsi: bagian waktu alat benar-benar menarik daya.
// motor: tarikan awal dibanding daya biasa. geser: urutan alat yang paling enak dipindah jamnya.
export const ALAT = [
  { id: 'lampu_teras', nama: 'Lampu teras', ruang: 'teras', watt: 7, pf: .8, jam: '18-5' },
  { id: 'lampu_tamu', nama: 'Lampu ruang tamu', ruang: 'tamu', watt: 12, pf: .8, jam: '18-22' },
  { id: 'tv', nama: 'TV', ruang: 'tamu', watt: 55, pf: .9, jam: '17-22' },
  { id: 'kipas', nama: 'Kipas angin', ruang: 'tamu', watt: 45, pf: .9, jam: '12-15,18-22' },
  { id: 'wifi', nama: 'Router Wi-Fi', ruang: 'tamu', watt: 10, pf: .6, jam: '0-24' },
  { id: 'lampu_dapur', nama: 'Lampu dapur', ruang: 'dapur', watt: 9, pf: .8, jam: '4-6,17-20' },
  { id: 'kulkas', nama: 'Kulkas', ruang: 'dapur', watt: 80, pf: .7, porsi: .5, motor: 5, jam: '0-24', catatan: 'Kompresornya mati-hidup. Rata-rata jalan setengah waktu.' },
  { id: 'nasi', nama: 'Magic com menanak', ruang: 'dapur', watt: 350, pf: 1, porsi: .7, geser: 5, jam: '5-6,17-18', catatan: 'Sekali menanak sekitar 40 menit.' },
  { id: 'hangat', nama: 'Magic com menghangatkan', ruang: 'dapur', watt: 50, pf: 1, jam: '6-17,18-21', catatan: 'Wattnya kecil, tapi menyala berjam-jam.' },
  { id: 'dispenser', nama: 'Dispenser panas', ruang: 'dapur', watt: 350, pf: 1, porsi: .2, jam: '0-24', ada: false, catatan: 'Pemanasnya menyala sekitar 12 menit tiap jam untuk menjaga air tetap panas.' },
  { id: 'microwave', nama: 'Microwave', ruang: 'dapur', watt: 900, pf: .9, porsi: .15, geser: 2, jam: '18-19', ada: false },
  { id: 'blender', nama: 'Blender', ruang: 'dapur', watt: 250, pf: .8, porsi: .1, motor: 2, geser: 2, jam: '6-7', ada: false },
  { id: 'lampu_mandi', nama: 'Lampu kamar mandi', ruang: 'mandi', watt: 5, pf: .8, jam: '4-6,18-22' },
  { id: 'cuci', nama: 'Mesin cuci', ruang: 'mandi', watt: 300, pf: .75, porsi: .7, motor: 3, geser: 3, jam: '9-10' },
  { id: 'heater', nama: 'Pemanas air mandi', ruang: 'mandi', watt: 350, pf: 1, porsi: .7, geser: 4, jam: '5-6,17-18', ada: false },
  { id: 'lampu_kamar', nama: 'Lampu kamar', ruang: 'kamar', watt: 9, pf: .8, jam: '18-22' },
  { id: 'ac', nama: 'AC', ruang: 'kamar', watt: 400, pf: .9, porsi: .75, motor: 4, jam: '21-5', ada: false, catatan: '400 W itu AC ½ PK. AC 1 PK sekitar 800 W.' },
  { id: 'hp', nama: 'Cas HP', ruang: 'kamar', watt: 15, pf: .6, jumlah: 2, jam: '21-24' },
  { id: 'lampu_kerja', nama: 'Lampu ruang kerja', ruang: 'kerja', watt: 9, pf: .8, jam: '19-22' },
  { id: 'laptop', nama: 'Laptop', ruang: 'kerja', watt: 60, pf: .9, jam: '19-22' },
  { id: 'setrika', nama: 'Setrika', ruang: 'kerja', watt: 350, pf: 1, porsi: .6, geser: 1, jam: '17-18', catatan: 'Setelah panas, pemanasnya mati-hidup.' },
  { id: 'pompa', nama: 'Pompa air', ruang: 'luar', watt: 250, pf: .75, porsi: .5, motor: 4, geser: 3, jam: '6-7,17-18', catatan: 'Tarikan awalnya bisa beberapa kali lipat.' },
];
export const MENURUT = Object.fromEntries(ALAT.map(a => [a.id, a]));

// Jadwal disimpan sebagai 24 bit, satu bit per jam.
export function jadwal(teks) {
  let m = 0;
  for (const b of teks.split(',')) { const [a, z] = b.split('-').map(Number); for (let j = a; j !== z; j = j + 1 === 24 && z !== 24 ? 0 : j + 1) m |= 1 << j; }
  return m;
}
export const nyala = (m, j) => (m >> j & 1) === 1;
export const ubahJam = (m, j, ya) => ya ? m | 1 << j : m & ~(1 << j);
export const banyakJam = m => { let n = 0; for (let j = 0; j < 24; j++) n += m >> j & 1; return n; };

export const awal = () => ({ gol: '900', tarif: null, pajak: 10, token: 100000,
  alat: Object.fromEntries(ALAT.map(a => [a.id, { ada: a.ada !== false, jumlah: a.jumlah || 1, watt: a.watt, jam: jadwal(a.jam) }])) });

export const golongan = s => GOLONGAN.find(g => g.id === s.gol);
export const tarif = s => s.tarif ?? golongan(s).tarif;
export const rupiahPerKwh = s => tarif(s) * (1 + s.pajak / 100);
export const vaAlat = (s, id) => s.alat[id].watt * s.alat[id].jumlah / MENURUT[id].pf;
export const menyala = (s, j) => ALAT.filter(a => s.alat[a.id].ada && nyala(s.alat[a.id].jam, j)).map(a => a.id);
export const bebanVA = (s, j) => menyala(s, j).reduce((n, id) => n + vaAlat(s, id), 0);
export const bebanWatt = (s, j) => menyala(s, j).reduce((n, id) => n + s.alat[id].watt * s.alat[id].jumlah, 0);
// Alat yang baru mulai menyala di jam itu, jadi menarik arus awal.
export const baruNyala = (s, j) => { const tadi = new Set(menyala(s, (j + 23) % 24)); return menyala(s, j).filter(id => !tadi.has(id)); };
export const jamLebih = s => Array.from({ length: 24 }, (_, j) => j).filter(j => jeglek(s, j, baruNyala(s, j)));

// MCB turun bila beban melewati daya, atau bila tarikan awal motor lebih dari 2,5 kali daya.
export const LONJAKAN = 2.5;
export function jeglek(s, j, baru = []) {
  const batas = golongan(s).va, beban = bebanVA(s, j);
  if (beban > batas) return { sebab: 'beban', va: beban };
  const [lonjak, id] = baru.reduce((n, id) => { const v = beban + vaAlat(s, id) * ((MENURUT[id].motor || 1) - 1); return v > n[0] ? [v, id] : n; }, [0]);
  return lonjak > LONJAKAN * batas ? { sebab: 'lonjakan', va: lonjak, id } : null;
}

export function kwhHarian(s, id) {
  const a = s.alat[id];
  return a.ada ? a.watt * a.jumlah * (MENURUT[id].porsi || 1) * banyakJam(a.jam) / 1000 : 0;
}
export function ringkas(s) {
  const per = ALAT.map(a => ({ id: a.id, kwh: kwhHarian(s, a.id) })).filter(x => x.kwh > 0).sort((a, b) => b.kwh - a.kwh);
  const harian = per.reduce((n, x) => n + x.kwh, 0), kwh = s.token / rupiahPerKwh(s);
  return { per, harian, kwh, hari: harian ? kwh / harian : Infinity, bulanKwh: harian * 30, bulanRp: harian * 30 * rupiahPerKwh(s) };
}

// Cari satu alat yang bisa dipindah ke jam lain supaya jam yang kelebihan beban jadi aman.
export function saranGeser(s) {
  const lebih = jamLebih(s), coba = (id, dari, ke) => ({ ...s, alat: { ...s.alat, [id]: { ...s.alat[id], jam: ubahJam(ubahJam(s.alat[id].jam, dari, false), ke, true) } } });
  for (const tuntas of [true, false]) for (const j of lebih) {
    const calon = menyala(s, j).filter(id => MENURUT[id].geser).sort((a, b) => MENURUT[a].geser - MENURUT[b].geser);
    for (const id of calon) {
      const ke = Array.from({ length: 17 }, (_, i) => i + 5).filter(k => k !== j && !nyala(s.alat[id].jam, k)).sort((a, b) => Math.abs(a - j) - Math.abs(b - j))
        .find(k => { const sisa = jamLebih(coba(id, j, k)); return sisa.every(x => lebih.includes(x)) && (tuntas ? !sisa.includes(j) : !sisa.includes(k) && bebanVA(s, j) > golongan(s).va); });
      if (ke !== undefined) return { id, dari: j, ke };
    }
  }
  return null;
}

const buang = (m, daftar) => daftar.reduce((x, j) => ubahJam(x, j, false), m);
const MALAM = [23, 0, 1, 2, 3, 4];
const terakhir = (m, n) => { const d = []; for (let i = 0; i < 24 && d.length < n; i++) { const j = (11 - i + 24) % 24; if (nyala(m, j)) d.push(j); } return d; };
const HEMAT = {
  hangat: [m => { let sisa = 0; for (let j = 0; j < 24; j++) if (nyala(m, j) && !nyala(m, (j + 23) % 24)) sisa |= 1 << j; return sisa; }, 'Cabut magic com sejam setelah nasi matang'],
  dispenser: [m => buang(m, [22, ...MALAM]), 'Matikan pemanas dispenser jam 22 sampai 5'],
  ac: [m => buang(m, terakhir(m, 2)), 'Pasang timer AC, mati dua jam lebih awal'],
  wifi: [m => buang(m, MALAM), 'Matikan router waktu semua orang tidur'],
  tv: [m => buang(m, terakhir(m, 1)), 'Kurangi TV satu jam'],
  kipas: [m => buang(m, terakhir(m, 1)), 'Kurangi kipas satu jam'],
  laptop: [m => buang(m, terakhir(m, 1)), 'Kurangi laptop satu jam'],
};
export function saranHemat(s) {
  return Object.entries(HEMAT).filter(([id]) => s.alat[id].ada).map(([id, [ubah, teks]]) => {
    const jam = ubah(s.alat[id].jam), beda = banyakJam(s.alat[id].jam) - banyakJam(jam);
    const kwh = kwhHarian(s, id) * (beda / (banyakJam(s.alat[id].jam) || 1)), r = ringkas(s);
    return { id, teks, jam, rp: kwh * 30 * rupiahPerKwh(s), hari: r.kwh / (r.harian - kwh) - r.hari };
  }).filter(x => x.rp >= 1000).sort((a, b) => b.rp - a.rp).slice(0, 3);
}

// Lampu meteran berkedip sekian kali per kWh. Jarak antar kedip memberi daya sebenarnya.
export function wattDariKedip(waktu, konstanta) {
  if (waktu.length < 2) return null;
  const detik = (waktu.at(-1) - waktu[0]) / 1000;
  return detik > 0 ? 3.6e6 * (waktu.length - 1) / (konstanta * detik) : null;
}

// Isi rumah dalam tautan: hanya angka, tanpa data pribadi.
export function kemas(s) {
  const isi = [1, s.gol, s.tarif, s.pajak, s.token, ALAT.map(a => { const x = s.alat[a.id]; return [a.id, x.ada ? 1 : 0, x.jumlah, x.watt, x.jam]; })];
  return btoa(JSON.stringify(isi)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const angka = (n, a, z, lain) => typeof n === 'number' && Number.isFinite(n) ? Math.min(z, Math.max(a, n)) : lain;
export function buka(teks) {
  try {
    const [v, gol, trf, pajak, token, alat] = JSON.parse(atob(teks.replace(/-/g, '+').replace(/_/g, '/'))), s = awal();
    if (v !== 1 || !GOLONGAN.some(g => g.id === gol) || !Array.isArray(alat)) return null;
    s.gol = gol; s.tarif = trf === null ? null : angka(trf, 1, 10000, null); s.pajak = angka(pajak, 0, 10, s.pajak); s.token = angka(token, 5000, 1e7, s.token);
    for (const [id, ada, jumlah, watt, jam] of alat) if (Object.hasOwn(s.alat, id)) {
      const b = s.alat[id];
      s.alat[id] = { ada: !!ada, jumlah: Math.round(angka(jumlah, 1, 20, b.jumlah)), watt: Math.round(angka(watt, 1, 5000, b.watt)), jam: angka(jam, 0, 2 ** 24 - 1, b.jam) | 0 };
    }
    return s;
  } catch { return null; }
}
