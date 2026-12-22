import test from 'node:test'; import assert from 'node:assert/strict';
import * as H from '../src/hitung.js';
const dekat = (a, b, t = .05) => assert.ok(Math.abs(a - b) <= t, `${a} bukan sekitar ${b}`);

test('jadwal melewati tengah malam', () => {
  const m = H.jadwal('18-5'); assert.equal(H.banyakJam(m), 11);
  assert.ok(H.nyala(m, 18) && H.nyala(m, 0) && H.nyala(m, 4) && !H.nyala(m, 5) && !H.nyala(m, 17));
  assert.equal(H.banyakJam(H.jadwal('0-24')), 24); assert.equal(H.banyakJam(H.jadwal('21-24')), 3);
});
test('kWh token sama dengan contoh yang diterbitkan media', () => {
  const s = H.awal(); s.pajak = 3;
  for (const [gol, kwh] of [['900s', 160.5], ['900', 71.8], ['1300', 67.2], ['3500', 57.1]]) { s.gol = gol; dekat(H.ringkas(s).kwh, kwh); }
  s.pajak = 10; s.gol = '1300'; dekat(H.ringkas(s).kwh, 62.9);
});
test('pemakaian = watt x porsi x jam', () => {
  const s = H.awal(); dekat(H.kwhHarian(s, 'kulkas'), .96, 1e-9); s.alat.kulkas.jumlah = 2; dekat(H.kwhHarian(s, 'kulkas'), 1.92, 1e-9);
  s.alat.kulkas.ada = false; assert.equal(H.kwhHarian(s, 'kulkas'), 0);
  const r = H.ringkas(H.awal()); dekat(r.hari * r.harian, r.kwh, 1e-6); assert.ok(r.harian > 3 && r.harian < 6);
});
test('rumah tanpa alat tidak membagi dengan nol', () => {
  const s = H.awal(); for (const a of Object.values(s.alat)) a.ada = false;
  assert.equal(H.ringkas(s).hari, Infinity); assert.deepEqual(H.saranHemat(s), []); assert.equal(H.saranGeser(s), null);
});
test('MCB turun karena beban atau tarikan awal motor', () => {
  const s = H.awal(); assert.deepEqual(H.jamLebih(s), [17]); assert.equal(H.jeglek(s, 17).sebab, 'beban'); assert.equal(H.jeglek(s, 12), null);
  s.gol = '1300'; assert.equal(H.jeglek(s, 17), null);
  s.gol = '900'; for (const a of Object.values(s.alat)) a.ada = false;
  Object.assign(s.alat.pompa, { ada: true, jam: H.jadwal('8-9') }); Object.assign(s.alat.setrika, { ada: true, watt: 550, jam: H.jadwal('8-9') });
  s.alat.pompa.watt = 260; assert.equal(H.jeglek(s, 8), null); assert.equal(H.jeglek(s, 8, ['pompa']), null); s.gol = '450'; s.alat.setrika.ada = false; s.alat.pompa.watt = 240; assert.deepEqual(H.jamLebih(s), [8]); assert.equal(H.jeglek(s, 8, ['pompa']).sebab, 'lonjakan'); assert.equal(H.jeglek(s, 8, ['setrika']), null);
});
test('saran geser membuat jam itu aman tanpa merusak jam lain', () => {
  const s = H.awal(), g = H.saranGeser(s); assert.equal(g.id, 'setrika'); assert.equal(g.dari, 17);
  const a = s.alat[g.id]; a.jam = H.ubahJam(H.ubahJam(a.jam, g.dari, false), g.ke, true); assert.deepEqual(H.jamLebih(s), []); assert.equal(H.saranGeser(s), null);
});
test('saran geser tidak pernah menambah jam bermasalah, dan tiap langkah maju', () => {
  let n = 1; const acak = () => (n = n * 48271 % 2147483647) / 2147483647;
  for (let i = 0; i < 400; i++) {
    const s = H.awal(); s.gol = ['450', '900', '1300', '2200'][i % 4]; for (const a of Object.values(s.alat)) { a.ada = acak() < .6; a.jam = 0; for (let j = 0; j < 24; j++) if (acak() < .2) a.jam |= 1 << j; }
    for (let k = 0, g; k < 60 && (g = H.saranGeser(s)); k++) {
      const sebelum = H.jamLebih(s), total = H.banyakJam(s.alat[g.id].jam), berat = sebelum.reduce((x, j) => x + H.bebanVA(s, j), 0); s.alat[g.id].jam = H.ubahJam(H.ubahJam(s.alat[g.id].jam, g.dari, false), g.ke, true); const sesudah = H.jamLebih(s);
      assert.ok(sesudah.every(j => sebelum.includes(j))); assert.equal(H.banyakJam(s.alat[g.id].jam), total); assert.ok(sesudah.length < sebelum.length || sesudah.reduce((x, j) => x + H.bebanVA(s, j), 0) < berat, 'berputar-putar'); assert.ok(k < 59);
    }
  }
});
test('saran hemat: angkanya cocok bila diterapkan', () => {
  const s = H.awal(), sebelum = H.ringkas(s), d = H.saranHemat(s); assert.ok(d.length >= 2); assert.equal(d[0].id, 'hangat');
  for (const x of d) { const t = structuredClone(s); t.alat[x.id].jam = x.jam; const r = H.ringkas(t); dekat(sebelum.bulanRp - r.bulanRp, x.rp, .01); dekat(r.hari - sebelum.hari, x.hari, 1e-6); }
  
  s.alat.ac.ada = true; const ac = H.saranHemat(s).find(x => x.id === 'ac'); assert.equal(H.banyakJam(ac.jam), 6); assert.ok(!H.nyala(ac.jam, 4) && !H.nyala(ac.jam, 3) && H.nyala(ac.jam, 21));
});
test('daya dari kedip meteran', () => {
  dekat(H.wattDariKedip([0, 5625], 1600), 400, 1e-6); dekat(H.wattDariKedip([0, 2000, 4000, 6000], 1600), 1125, 1e-6);
  assert.equal(H.wattDariKedip([5], 1600), null); assert.equal(H.wattDariKedip([5, 5], 1600), null);
});
test('tautan bolak-balik utuh, tautan rusak ditolak', () => {
  const s = H.awal(); s.gol = '2200'; s.tarif = 1500.5; s.alat.ac.ada = true; s.alat.tv.jam = 0; assert.deepEqual(H.buka(H.kemas(s)), s);
  for (const x of ['', 'zzz', btoa('[]'), btoa('[1,"x",null,1,1,[]]'), btoa('{"a":1}')]) assert.equal(H.buka(x), null);
  const n = H.buka(btoa(JSON.stringify([1, '900', 'a', 99, -5, [['tv', 1, 1e9, -3, 2 ** 40], ['__proto__', 1, 1, 1, 1], ['hantu', 1, 1, 1, 1]]])));
  assert.equal(n.pajak, 10); assert.equal(n.token, 5000); assert.equal(n.tarif, null); assert.equal(n.alat.tv.jumlah, 20); assert.equal(n.alat.tv.watt, 1); assert.ok(!('hantu' in n.alat));
});
