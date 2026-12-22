import * as H from './hitung.js';
import { buatRumah } from './rumah.js';
import { bunyi, aturSuara } from './bunyi.js';

const $ = id => document.getElementById(id), { ALAT, MENURUT, GOLONGAN } = H;
const angka = (n, d = 0) => n.toLocaleString('id-ID', { maximumFractionDigits: d }), rp = n => 'Rp' + angka(Math.round(n)), kira = n => rp(n < 1000 ? n : Math.round(n / 100) * 100), pukul = j => String(Math.floor(j)).padStart(2, '0') + '.00';
const ingat = { ambil(k) { try { return localStorage.getItem(k); } catch { return null; } }, taruh(k, v) { try { localStorage.setItem(k, v); } catch { /* penyimpanan dimatikan */ } } };
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
let s = H.buka(location.hash.slice(3)) || H.buka(ingat.ambil('rumah') || '') || H.awal();
if (location.hash) history.replaceState(null, '', location.pathname);
let jam = 18.5, mcb = true, putar = false, terpilih = null, tampilSemua = false, tunda = 0, rumah;
const kini = () => Math.floor(jam) % 24;

// Angka tujuh ruas seperti layar meteran.
const RUAS = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g', ' ': '' };
const BENTUK = { a: '8,2 40,2 34,10 14,10', b: '42,4 42,38 38,41 35,37 35,12', c: '42,46 42,80 35,72 35,47 38,43', d: '8,82 40,82 34,74 14,74', e: '6,46 6,80 13,72 13,47 10,43', f: '6,4 6,38 10,41 13,37 13,12', g: '11,42 15,38 33,38 37,42 33,46 15,46' };
const tujuhRuas = t => `<svg viewBox="0 0 ${t.length * 50} 84" aria-hidden="true">${[...t].map((c, i) => `<g transform="translate(${i * 50} 0) skewX(-4)">${Object.entries(BENTUK).map(([k, p]) => `<polygon points="${p}" class="${RUAS[c].includes(k) ? 'hidup' : 'mati'}"/>`).join('')}</g>`).join('')}</svg>`;

let kabarJam; const kabar = t => { $('kabar').textContent = t; $('kabar').classList.add('ada'); clearTimeout(kabarJam); kabarJam = setTimeout(() => $('kabar').classList.remove('ada'), 2600); };

// MCB
function turunkan(sebab) {
  clearTimeout(tunda); tunda = 0; if (!mcb) return; mcb = false; hentikan(); bunyi('jeglek'); if (rumah) rumah.K.goyang = 1; navigator.vibrate?.(120);
  const batas = H.golongan(s).va, j = kini(); $('kartu').hidden = $('label').hidden = true;
  $('turunTeks').textContent = sebab.sebab === 'beban' ? `Jam ${pukul(j)} bebannya ${angka(sebab.va)} VA, padahal daya rumah ${angka(batas)} VA. Matikan salah satu dulu.` : `${MENURUT[sebab.id].nama} baru mulai jalan. Tarikan awalnya bikin beban sesaat ${angka(sebab.va)} VA, padahal daya rumah ${angka(batas)} VA. Matikan salah satu dulu.`;
  const besar = H.menyala(s, j).sort((a, b) => H.vaAlat(s, b) - H.vaAlat(s, a)).slice(0, 4);
  $('turunPilihan').replaceChildren(...besar.map(id => { const b = document.createElement('button'); b.type = 'button'; b.textContent = `${MENURUT[id].nama}, ${angka(s.alat[id].watt * s.alat[id].jumlah)}\u00a0W`; b.setAttribute('aria-pressed', 'false'); b.title = 'Matikan'; b.onclick = () => { const mati = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', mati); setel(id, j, !mati); bunyi('klik'); }; return b; }));
  $('turun').hidden = false; segar();
}
function naikkan() {
  mcb = true; $('turun').hidden = true; bunyi('naik'); segar(); const x = H.jeglek(s, kini()); if (x) tunda = setTimeout(turunkan, 450, x); if (x && rumah) rumah.K.turun = .45;
}
function periksa(baru = []) {
  if (!mcb || tunda) return; const x = H.jeglek(s, kini(), baru); if (!x) return;
  if (rumah) rumah.K.turun = .5; tunda = setTimeout(() => { tunda = 0; const y = H.jeglek(s, kini(), baru); if (y) turunkan(y); }, putar ? 160 : 480);
}
const setel = (id, j, ya) => { s.alat[id].jam = H.ubahJam(s.alat[id].jam, j, ya); if (ya) s.alat[id].ada = true; segar(); };

// Waktu
function hentikan() { putar = false; $('putar').textContent = 'Putar sehari'; }
let sisaPutar = 0;
function pindahJam(j) { const lama = kini(), dulu = new Set(H.menyala(s, lama)); jam = (j + 24) % 24; if (kini() !== lama) { segar(); periksa(H.menyala(s, kini()).filter(id => !dulu.has(id))); } else segarJam(); }
function segarJam() {
  $('pukul').textContent = `${String(kini()).padStart(2, '0')}.${String(Math.floor(jam % 1 * 60)).padStart(2, '0')}`; $('jarum').style.left = jam / 24 * 100 + '%'; if (document.activeElement !== $('jam') || putar) $('jam').value = jam;
  if (rumah) rumah.K.jam = jam;
}

// Tampilan
const deretan = $('batang').children; for (let i = 0; i < 24; i++) $('batang').append(document.createElement('i'));
const alatBaris = {};
function segar() {
  const batas = H.golongan(s).va, j = kini(), va = H.bebanVA(s, j), semua = Array.from({ length: 24 }, (_, k) => H.bebanVA(s, k)), maks = Math.max(batas * 1.3, ...semua) * 1.04, r = H.ringkas(s);
  if (rumah) { rumah.K.listrik = mcb; rumah.K.nyala = new Set(H.menyala(s, j)); rumah.K.ada = new Set(ALAT.filter(a => s.alat[a.id].ada).map(a => a.id)); for (const a of ALAT) rumah.K.watt[a.id] = s.alat[a.id].watt * s.alat[a.id].jumlah; }
  semua.forEach((v, k) => { const e = deretan[k]; e.style.setProperty('--t', v / maks * 100 + '%'); e.style.setProperty('--b', Math.min(100, batas / (v || 1) * 100) + '%'); e.className = k === j ? 'kini' : ''; }); $('batas').style.bottom = batas / maks * 100 + '%';
  $('beban').textContent = `${angka(mcb ? va : 0)} VA`; $('bebanInfo').textContent = mcb ? `terpakai dari ${angka(batas)} VA` : 'karena MCB turun'; $('beban').parentElement.classList.toggle('lebih', mcb && va > batas);
  $('mcb').setAttribute('aria-pressed', mcb); $('mcb').setAttribute('aria-label', mcb ? 'MCB naik, listrik menyala. Tekan untuk menurunkan.' : 'MCB turun, listrik mati. Tekan untuk menaikkan.'); $('mcbAmpere').textContent = H.golongan(s).mcb + ' A';
  $('jam').setAttribute('aria-valuetext', `Jam ${pukul(j)}, beban ${angka(va)} VA${va > batas ? ', melebihi daya rumah' : ''}`);
  // LCD
  const h = r.hari, bulat = h === Infinity ? '--' : h < 1 ? '0' : h > 999 ? '999' : String(Math.floor(h)); $('lcdHari').innerHTML = tujuhRuas(bulat.padStart(2, ' ')); $('lcdHari').setAttribute('aria-label', bulat === '--' ? 'Tidak ada pemakaian' : bulat);
  $('lcdKwh').textContent = `${rp(s.token)} jadi ${angka(r.kwh, 1)}\u00a0kWh`; $('lcdHabis').textContent = h === Infinity ? 'Belum ada alat yang menyala' : h > 999 ? 'Pemakaiannya kecil sekali' : 'Habis sekitar ' + new Date(Date.now() + h * 864e5).toLocaleDateString('id-ID', { day: 'numeric', month: 'long' }).replace(/ /g, '\u00a0');
  // Isian
  $('gol').value = s.gol; $('token').value = s.token; for (const [id, v] of [['tarif', H.tarif(s)], ['pajak', s.pajak]]) if (document.activeElement !== $(id)) $(id).value = v;
  $('catatTarif').textContent = (s.tarif !== null ? 'Tarif ini kamu isi sendiri. ' : new Date() > new Date(H.TARIF_SAMPAI + 'T23:59:59+07:00') ? 'Tarif bawaan berlaku sampai 31 Desember 2026. Cocokkan dengan yang terbaru. ' : 'Tarif Oktober sampai Desember 2026. ') + 'Pajak tiap daerah berbeda, paling tinggi 10%. Lihat baris PPJ atau PBJT di struk token.';
  // Peringatan
  const lebih = H.jamLebih(s), g = H.saranGeser(s); $('awas').hidden = !lebih.length;
  if (lebih.length) { const x0 = H.jeglek(s, lebih[0], H.baruNyala(s, lebih[0])); $('awasTeks').textContent = lebih.length === 1 ? x0.sebab === 'beban' ? `Jam ${pukul(lebih[0])} bakal jeglek: ${angka(x0.va)} VA, batasnya ${angka(batas)} VA.` : `Jam ${pukul(lebih[0])} bisa jeglek waktu ${kecil(x0.id)} mulai jalan: sesaat ${angka(x0.va)} VA.` : `Bakal jeglek di ${lebih.length} jam: ${lebih.map(pukul).join(', ')}.${g ? '' : ' Kurangi alat di jam itu atau tambah daya.'}`; if (lebih.length === 1 && !g) $('awasTeks').textContent += ' Kurangi alat di jam itu atau tambah daya.'; $('awasGeser').hidden = !g; if (g) { $('awasGeser').textContent = `Geser ${kecil(g.id)} ke jam ${pukul(g.ke)}`; $('awasGeser').onclick = () => { s.alat[g.id].jam = H.ubahJam(H.ubahJam(s.alat[g.id].jam, g.dari, false), g.ke, true); segar(); kabar(`${MENURUT[g.id].nama} pindah ke jam ${pukul(g.ke)}`); }; } }
  // Peringkat
  $('bulanan').textContent = r.harian ? `Sebulan sekitar ${angka(r.bulanKwh)} kWh, atau ${kira(r.bulanRp)}.` : 'Belum ada alat yang dipakai.'; const per = tampilSemua ? r.per : r.per.slice(0, 6), puncak = r.per[0]?.kwh || 1, rpKwh = H.rupiahPerKwh(s) * 30;
  const li = $('makan').children; while (li.length > per.length) li[li.length - 1].remove(); while (li.length < per.length) { const e = document.createElement('li'); e.innerHTML = '<button type="button"><span></span><b></b><i></i></button>'; $('makan').append(e); }
  per.forEach((x, k) => { const b = li[k].firstChild; b.children[0].textContent = MENURUT[x.id].nama; b.children[1].textContent = kira(x.kwh * rpKwh); b.children[2].style.setProperty('--p', x.kwh / puncak * 100 + '%'); b.onclick = () => bukaAlat(x.id); });
  $('makanSemua').hidden = r.per.length <= 6; $('makanSemua').textContent = tampilSemua ? 'Tampilkan enam teratas' : `Tampilkan semua (${r.per.length})`;
  const hm = H.saranHemat(s); $('hematBagian').hidden = !hm.length; $('hemat').replaceChildren(...hm.map(x => { const e = document.createElement('li'); e.innerHTML = '<b></b><span></span><button type="button">Terapkan</button>'; e.children[0].textContent = x.teks; e.children[0].style.fontWeight = 500; e.children[1].textContent = `Hemat ${kira(x.rp)} sebulan, token tahan ${angka(x.hari, 1)} hari lebih lama`; e.children[2].setAttribute('aria-label', 'Terapkan: ' + x.teks); e.children[2].onclick = () => { s.alat[x.id].jam = x.jam; segar(); kabar(`Hemat ${kira(x.rp)} sebulan`); }; return e; }));
  for (const a of ALAT) segarBaris(a.id, rpKwh); segarKartu(); segarJam(); ingat.taruh('rumah', H.kemas(s));
}
const kecil = id => { const n = MENURUT[id].nama; return n[0].toLowerCase() + n.slice(1); };
function segarKartu() {
  if (!terpilih || !mcb) return; const x = s.alat[terpilih], on = H.nyala(x.jam, kini()) && x.ada, w = x.watt * x.jumlah;
  $('kartuNama').textContent = MENURUT[terpilih].nama; $('kartuInfo').textContent = on ? `Nyala, ${angka(w)} W, ${rp(w * (MENURUT[terpilih].porsi || 1) / 1000 * H.rupiahPerKwh(s))} per jam` : `Mati di jam ${pukul(kini())}`;
}

// Daftar alat
for (const [ruang, nama] of Object.entries(H.RUANG)) {
  const h = document.createElement('h3'); h.textContent = nama; $('daftar').append(h);
  for (const a of ALAT.filter(a => a.ruang === ruang)) {
    const e = document.createElement('div'); e.className = 'alat'; e.innerHTML = `<div><input type="checkbox" aria-label="${a.nama} ada di rumah"><button type="button" class="buka" aria-expanded="false">${a.nama}<span></span></button><b class="rp"></b></div>`;
    const [cek, tombol, biaya] = e.firstChild.children; alatBaris[a.id] = { e, cek, tombol, ket: tombol.querySelector('span'), biaya }; $('daftar').append(e);
    cek.onchange = () => { s.alat[a.id].ada = cek.checked; const baru = cek.checked && H.nyala(s.alat[a.id].jam, kini()) ? [a.id] : []; segar(); periksa(baru); }; tombol.onclick = () => bukaBaris(a.id, tombol.getAttribute('aria-expanded') !== 'true');
  }
}
function segarBaris(id, rpKwh) {
  const b = alatBaris[id], x = s.alat[id], n = H.banyakJam(x.jam); b.e.classList.toggle('absen', !x.ada); b.cek.checked = x.ada; b.ket.textContent = `${x.jumlah > 1 ? x.jumlah + ' × ' : ''}${angka(x.watt)} W, ${n === 24 ? 'seharian' : n + ' jam sehari'}`; b.biaya.textContent = x.ada ? kira(H.kwhHarian(s, id) * rpKwh) : '';
  if (b.atur) { for (const [i, v] of [[b.watt, x.watt], [b.jumlah, x.jumlah]]) if (document.activeElement !== i) i.value = v; [...b.strip.children].forEach((t, j) => t.setAttribute('aria-pressed', H.nyala(x.jam, j))); }
}
function bukaBaris(id, ya) {
  for (const k in alatBaris) if (alatBaris[k].atur && (k !== id || !ya)) { alatBaris[k].atur.remove(); alatBaris[k].atur = null; alatBaris[k].tombol.setAttribute('aria-expanded', 'false'); }
  const b = alatBaris[id]; if (!ya || b.atur) return; const a = MENURUT[id], e = document.createElement('div'); e.className = 'atur';
  e.innerHTML = `<div class="dua"><label>Watt di label<input type="number" inputmode="numeric" min="1" max="5000"></label><label>Jumlah<input type="number" inputmode="numeric" min="1" max="20"></label></div><p class="jadwal">Menyala di jam (geser untuk mengisi beberapa jam)</p><div class="strip" role="group" aria-label="Jam menyala">${Array.from({ length: 24 }, (_, j) => `<button type="button" aria-label="Jam ${pukul(j)}">${j}</button>`).join('')}</div>${a.catatan ? `<p class="catat">${a.catatan}</p>` : ''}`;
  b.atur = e; [b.watt, b.jumlah] = e.querySelectorAll('input'); b.strip = e.querySelector('.strip'); b.e.append(e); b.tombol.setAttribute('aria-expanded', 'true');
  for (const [i, k, maks] of [[b.watt, 'watt', 5000], [b.jumlah, 'jumlah', 20]]) { i.oninput = () => { const v = Math.round(+i.value); if (v >= 1 && v <= maks) { s.alat[id][k] = v; segar(); } }; i.onchange = () => { i.value = s.alat[id][k]; periksa(); }; i.onblur = () => { i.value = s.alat[id][k]; }; }
  let isi = null; const cat = (t, ya) => { const j = [...b.strip.children].indexOf(t); if (j >= 0 && H.nyala(s.alat[id].jam, j) !== ya) { setel(id, j, ya); if (j === kini() && ya) periksa([id]); } };
  b.strip.onpointerdown = ev => { const t = ev.target.closest('button'); if (!t) return; isi = t.getAttribute('aria-pressed') !== 'true'; cat(t, isi); b.strip.setPointerCapture(ev.pointerId); };
  b.strip.onpointermove = ev => { if (isi !== null) { const t = document.elementFromPoint(ev.clientX, ev.clientY); if (t?.parentElement === b.strip) cat(t, isi); } }; b.strip.onpointerup = b.strip.onpointercancel = () => { isi = null; };
  b.strip.onclick = ev => { if (ev.detail === 0 && ev.target.closest('button')) cat(ev.target, ev.target.getAttribute('aria-pressed') !== 'true'); };
  segarBaris(id, H.rupiahPerKwh(s) * 30);
}
function bukaAlat(id) { pilihTab('alat'); bukaBaris(id, true); alatBaris[id].e.scrollIntoView({ block: 'center', behavior: tenang ? 'auto' : 'smooth' }); alatBaris[id].tombol.focus({ preventScroll: true }); }

// Tab
const TAB = ['token', 'alat', 'ukur'];
function pilihTab(n) { for (const t of TAB) { const ya = t === n; $('tab-' + t).setAttribute('aria-selected', ya); $('tab-' + t).tabIndex = ya ? 0 : -1; $('isi-' + t).hidden = !ya; } }
for (const t of TAB) { $('tab-' + t).onclick = () => pilihTab(t); $('tab-' + t).onkeydown = e => { const g = { ArrowRight: 1, ArrowLeft: 2 }[e.key]; if (g) { const n = TAB[(TAB.indexOf(t) + g) % 3]; pilihTab(n); $('tab-' + n).focus(); } }; }

// Isian dan tombol
$('gol').append(...GOLONGAN.map(g => new Option(g.nama, g.id)));
$('gol').onchange = e => { s.gol = e.target.value; s.tarif = null; segar(); periksa(); };
$('token').onchange = e => { s.token = +e.target.value; segar(); };
$('tarif').oninput = e => { const v = +e.target.value; if (v >= 1 && v <= 10000) { s.tarif = v === H.golongan(s).tarif ? null : v; segar(); } }; $('pajak').oninput = e => { const v = +e.target.value; if (e.target.value !== '' && v >= 0 && v <= 10) { s.pajak = v; segar(); } }; $('tarif').onblur = $('pajak').onblur = () => { $('tarif').value = H.tarif(s); $('pajak').value = s.pajak; };
$('makanSemua').onclick = () => { tampilSemua = !tampilSemua; segar(); };
$('mcb').onclick = () => { if (mcb) { clearTimeout(tunda); tunda = 0; mcb = false; hentikan(); bunyi('klik'); $('kartu').hidden = true; segar(); } else naikkan(); };
$('turunNaik').onclick = naikkan;
$('jam').oninput = e => { hentikan(); pindahJam(+e.target.value); };
$('putar').onclick = () => { if (putar) return hentikan(); if (!mcb) naikkan(); putar = true; sisaPutar = 24; $('putar').textContent = 'Berhenti'; $('kartu').hidden = true; terpilih = null; bunyi('klik'); };
$('ulang').onclick = () => { s = H.awal(); tampilSemua = false; bukaBaris('tv', false); segar(); kabar('Isi rumah kembali ke awal'); };
$('bagikan').onclick = async () => { const u = location.origin + '/#r=' + H.kemas(s); try { await navigator.clipboard.writeText(u); kabar('Tautan tersalin'); } catch { prompt('Salin tautan ini:', u); } };
$('kartuAtur').onclick = () => bukaAlat(terpilih);
let bersuara = ingat.ambil('suara') !== 'mati'; const segarSuara = () => { aturSuara(bersuara); $('suara').setAttribute('aria-pressed', bersuara); $('suara').setAttribute('aria-label', bersuara ? 'Matikan suara' : 'Nyalakan suara'); }; segarSuara();
$('suara').onclick = () => { bersuara = !bersuara; ingat.taruh('suara', bersuara ? 'hidup' : 'mati'); segarSuara(); bunyi('klik'); };

// Cek meteran
let ketukan = [], acuan = null;
const watt = () => H.wattDariKedip(ketukan, +$('konstanta').value);
function segarUkur() {
  const w = watt(), n = ketukan.length; $('ukurUlang').hidden = !n; $('banding').hidden = !(n >= 4); $('ketukTeks').textContent = n ? `${n} kedip` : 'Ketuk saat berkedip';
  if (!w) { $('hasilUtama').textContent = acuan ? `Pembanding: ${angka(acuan)} W` : ''; $('hasilRinci').textContent = n ? 'Tunggu kedip berikutnya, lalu ketuk lagi.' : acuan ? 'Nyalakan alatnya, lalu ukur lagi.' : ''; return; }
  const sehari = w * 24 / 1000 * H.rupiahPerKwh(s), belum = n < 5 ? ' Terus ketuk sampai 5 kali supaya lebih tepat.' : '';
  $('hasilUtama').textContent = acuan ? `Selisih ${angka(w - acuan)} W` : `${angka(w)} W`; $('hasilRinci').textContent = (acuan ? `Sekarang ${angka(w)} W, tadi ${angka(acuan)} W.` : `Kalau terus begini, ${kira(sehari)} sehari.`) + belum;
}
$('ketuk').onpointerdown = e => { e.preventDefault(); $('ketuk').focus(); ketuk(); }; $('ketuk').onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); ketuk(); } }; $('ketuk').onclick = e => { if (e.detail === 0 && e.isTrusted && !e.pointerType) ketuk(); };
function ketuk() { const t = performance.now(); if (ketukan.length && t - ketukan.at(-1) < 60) return; ketukan.push(t); $('ketuk').classList.add('kedip'); setTimeout(() => $('ketuk').classList.remove('kedip'), 90); bunyi('klik'); segarUkur(); }
$('konstanta').onchange = () => { if (rumah) rumah.K.konstanta = +$('konstanta').value; segarUkur(); }; $('ukurUlang').onclick = () => { ketukan = []; acuan = null; segarUkur(); }; $('banding').onclick = () => { acuan = watt(); ketukan = []; segarUkur(); $('ketuk').focus(); };

// Rumah 3D
const kanvas = $('kanvas'), wadah = $('layar');
try { rumah = buatRumah(kanvas, tenang); } catch (e) { console.error(e); $('gagal').hidden = false; }
const fokus = r => { rumah.K.fokus = r; $('keluar').hidden = !r; };
if (rumah) {
  new ResizeObserver(() => rumah.ukur()).observe(wadah); rumah.ukur(); let tekan = null;
  const letak = e => { const b = kanvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  kanvas.onpointerdown = e => { tekan = letak(e); };
  kanvas.onpointerup = e => { if (!tekan) return; const [x, y] = letak(e); if (Math.hypot(x - tekan[0], y - tekan[1]) > 12) return; tekan = null; const p = rumah.pilih(x, y, e.pointerType === 'mouse' ? 24 : 27);
    if (p.alat && mcb) { const j = kini(), ya = !(H.nyala(s.alat[p.alat].jam, j)); terpilih = p.alat; $('kartu').hidden = false; setel(p.alat, j, ya); bunyi(ya ? 'nyala' : 'klik'); hentikan(); if (ya) periksa([p.alat]); }
    else if (p.ruang && p.ruang !== rumah.K.fokus) { fokus(p.ruang); $('kartu').hidden = true; } else { fokus(null); $('kartu').hidden = true; } };
  kanvas.onpointermove = e => { if (e.pointerType !== 'mouse') return; const [x, y] = letak(e), b = kanvas.getBoundingClientRect(), p = rumah.pilih(x, y, 24); rumah.K.geserX = x / b.width * 2 - 1; rumah.K.geserY = 1 - y / b.height * 2; kanvas.style.cursor = p.alat || p.ruang ? 'pointer' : ''; $('label').hidden = !p.alat || !mcb; if (p.alat) { const [a, c] = rumah.kePx(p.alat); $('label').textContent = `${MENURUT[p.alat].nama}, ${angka(s.alat[p.alat].watt * s.alat[p.alat].jumlah)} W`; $('label').style.transform = `translate(calc(${a}px - 50%), ${c - 48}px)`; } };
  kanvas.onpointerleave = () => { rumah.K.geserX = rumah.K.geserY = 0; $('label').hidden = true; }; $('keluar').onclick = () => fokus(null); addEventListener('keydown', e => { if (e.key === 'Escape') fokus(null); });
  let tampak = true; new IntersectionObserver(d => { tampak = d[0].isIntersecting; }).observe(wadah);
  let lalu = 0, lambat = 0, hitungan = 0, skala = Math.min(devicePixelRatio, 2);
  const putaran = t => { requestAnimationFrame(putaran); const dt = Math.min(.05, (t - lalu) / 1000 || .016), nyata = t - lalu; lalu = t;
    if (putar && !tunda) { const d = dt * 1.15; sisaPutar -= d; if (sisaPutar <= 0) hentikan(); pindahJam(jam + d); }
    if (!tampak) return; rumah.gambar(t / 1000, dt); for (const [e, x, y] of [[$('judul'), 130, 90], [$('pukul').parentElement, wadah.clientWidth - 110, 48], [$('suara'), wadah.clientWidth - 70, 92]]) { const w = rumah.terangLangit(x, y) > .19 ? '#0c3330' : '#f6f8ee'; if (e.dataset.w !== w) { e.dataset.w = w; e.style.color = w; } }
    // HP yang tidak kuat: turunkan ketajaman, bukan kelancaran.
    if (nyata < 200) { lambat += nyata; if (++hitungan === 50) { if (lambat / 50 > 24 && skala > 1) { skala = Math.max(1, skala - .4); rumah.perender.setPixelRatio(skala); } lambat = hitungan = 0; } } };
  requestAnimationFrame(putaran);
}
segar(); segarUkur();
window.jeglek = { rumah, keadaan: () => ({ s, jam, mcb, putar }) };
