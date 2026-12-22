// Rumah jengki yang dibelah: ruang, alat, kabel, dan gerakannya.
import * as THREE from 'three';
import { Tumpuk, bahanRuang, suasana, buatLangit, buatKabel, pijar, halo } from './bahan.js';
import { ALAT, MENURUT } from './hitung.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), B = -3; // B = dinding belakang
const atapY = x => x < -.8 ? 6.6 + (x + .8) * .533 : 6.6 - (x + .8) * .353;
export const KOTAK = { teras: [-6.4, -3.7, 0, 3], tamu: [-3.6, .2, 0, 2.5], dapur: [.35, 3.2, 0, 2.5], mandi: [3.35, 5.3, 0, 2.5], kamar: [-3.9, .9, 2.72, 5.9], kerja: [1.05, 5, 2.72, 5.4], luar: [5.5, 7.8, 0, 5] };
const HANGAT = '#ffb765';

export function buatRumah(kanvas, tenang) {
  const r = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false;
  const dunia = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(20, 1, 1, 120), langit = buatLangit(); dunia.add(langit);
  const surya = new THREE.DirectionalLight(), sekitar = new THREE.HemisphereLight(); dunia.add(surya, surya.target, sekitar);
  surya.castShadow = true; surya.shadow.mapSize.set(2048, 2048); surya.shadow.bias = -.0006; surya.shadow.normalBias = .03; surya.shadow.radius = 3;
  Object.assign(surya.shadow.camera, { left: -11, right: 11, top: 9, bottom: -7, near: 1, far: 50 }); surya.target.position.set(0, 2.6, -1.5);

  // Sumber cahaya di dalam rumah. n = nyala sekarang, dihaluskan tiap bingkai.
  const L = {}; const lampu = (nama, x, y, z, w, kuat) => { L[nama] = { pos: V(x, y, z), warna: new THREE.Color(w), kuat, cahaya: new THREE.Color(0), n: 0 }; };
  lampu('teras', -5, 2.75, -1.4, HANGAT, 2.1); lampu('tamu', -1.6, 1.85, -1.3, HANGAT, 2.5); lampu('dapur', 1.8, 1.9, -1.3, '#ffd9a0', 2.4); lampu('mandi', 4.3, 1.86, -1.4, '#e4f0ff', 1.7);
  lampu('kamar', -.9, 4.75, -1.4, HANGAT, 2.6); lampu('kerja', 2.75, 4.35, -1.3, '#ffd9a0', 2.4); lampu('tv', -.75, 1.1, -1.9, '#7fb6ff', 1.1); lampu('laptop', 3.75, 3.9, -2, '#9fd0ff', .7); lampu('hp', .1, 3.6, -1.6, '#a8d8ff', .25);
  const bahan = { luar: bahanRuang([L.teras, L.tamu, L.dapur, L.mandi]), teras: bahanRuang([L.teras]), tamu: bahanRuang([L.tamu, L.tv]), dapur: bahanRuang([L.dapur]), mandi: bahanRuang([L.mandi]), kamar: bahanRuang([L.kamar, L.hp]), kerja: bahanRuang([L.kerja, L.laptop]) };
  const T = Object.fromEntries(Object.keys(bahan).map(k => [k, new Tumpuk()]));
  const kaca = pijar('#9bd9d0'), jendela = (t, x, y, l, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), kaca); m.position.set(x, y + h / 2, B + .012); dunia.add(m);
    for (const d of [-l / 2, 0, l / 2]) t.kotak('#f6efdc', .06, h + .06, .07, x + d, y - .03, B + .03); for (const d of [0, h]) t.kotak('#f6efdc', l + .12, .06, .09, x, y + d - .03, B + .03); };
  const tegel = (t, a, z, y, w1, w2, u = .38) => { let i = 0; for (let x = a; x < z - .01; x += u, i++) for (let d = 0, j = 0; d < 3 - .01; d += u, j++) { const l = Math.min(u, z - x), p = Math.min(u, 3 - d); t.kotak((i + j) % 2 ? w1 : w2, l - .008, .03, p - .008, x + l / 2, y - .03, -d - p / 2); } };

  // Halaman
  T.luar.tambah(new THREE.CylinderGeometry(21, 21, .5, 96).scale(1, 1, .5), '#5f9e6b', .2, -.52, 3.4).tambah(new THREE.CylinderGeometry(3.4, 3.4, .02, 48).scale(1, 1, .55), '#6fae78', -4.6, -.265, 2.9).tambah(new THREE.CylinderGeometry(4.6, 4.6, .02, 48).scale(1, 1, .4), '#6fae78', 6, -.266, 1.9);
  T.luar.kotak('#d9d2bd', 12, .27, 3.5, -.45, -.27, -1.5); for (let i = 0; i < 4; i++) T.luar.tumpul('#d9d2bd', 1, .05, .42, -5 + i * .12, -.275, .62 + i * .52, .02);
  // Ruang tamu
  tegel(T.tamu, -3.6, .2, .03, '#c4513c', '#f0dfb8'); T.tamu.kotak('#8fcbb7', 3.8, 2.5, .12, -1.7, 0, B - .06).kotak('#5e9f8f', 3.8, .1, .03, -1.7, .03, B + .015).kotak('#f6efdc', .15, 2.5, 3.12, .275, 0, -1.56).kotak('#79b8a5', .15, 2.5, 3.12, -3.675, 0, -1.56);
  jendela(T.tamu, -2.75, .95, 1.05, .82);
  T.tamu.kotak('#6b3f2a', .8, .46, .04, -.72, 1.33, B + .03).kotak('#bfe3ee', .72, .38, .02, -.72, 1.37, B + .05).bidang('#3f7d5a', [[-1.08, 1.37], [-.88, 1.64], [-.68, 1.37]], .01, B + .062).bidang('#4d9168', [[-.8, 1.37], [-.56, 1.67], [-.36, 1.37]], .01, B + .058).tambah(new THREE.CircleGeometry(.055, 20), '#f7b733', -.74, 1.65, B + .0605).bidang('#d9c08a', [[-.8, 1.37], [-.73, 1.5], [-.71, 1.5], [-.6, 1.37]], .01, B + .074);
  const kursi = (t, x, z, w, ry) => { const k = new Tumpuk(); k.tumpul(w, .72, .16, .62, 0, .34, 0, .06).tumpul(w, .72, .52, .13, 0, .44, -.3, .06, -.22); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.batang('#6b3f2a', .022, [a * .28, .36, b * .24], [a * .38, .03, b * .32]); for (const a of [-1, 1]) k.batang('#6b3f2a', .02, [a * .38, .6, .28], [a * .38, .66, -.3]).batang('#6b3f2a', .018, [a * .38, .6, .28], [a * .34, .36, .26]); for (const g of k.isi) { g.rotateY(ry); g.translate(x, 0, z); t.isi.push(g); } };
  kursi(T.tamu, -3, -1.2, '#e2a72e', 1.15); kursi(T.tamu, -2.55, -2.35, '#e2a72e', .35);
  T.tamu.tambah(new THREE.CylinderGeometry(.95, .95, .015, 40), '#2f6b5e', -1.75, .042, -1.15).tambah(new THREE.CylinderGeometry(.7, .7, .015, 40), '#f0dfb8', -1.75, .048, -1.15).tambah(new THREE.CylinderGeometry(.42, .42, .015, 40), '#c4513c', -1.75, .054, -1.15);
  T.tamu.tumpul('#a5683f', 1.7, .42, .46, -.78, .2, -2.68, .03).kotak('#c98a55', .8, .32, .02, -1.2, .25, -2.44).kotak('#c98a55', .72, .32, .02, -.35, .25, -2.44); for (const x of [-1.5, -.06]) for (const z of [-2.85, -2.5]) T.tamu.batang('#4a2c1d', .022, [x + (x < -.7 ? .1 : -.1), .22, z], [x, .03, z]);
  // Dapur
  tegel(T.dapur, .35, 3.2, .03, '#f6efdc', '#3f8f80'); T.dapur.kotak('#f3bb49', 2.85, 2.5, .12, 1.775, 0, B - .06).kotak('#e9a93a', .15, 2.5, 3.12, 3.275, 0, -1.56);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) T.dapur.kotak((i + j) % 2 ? '#f6efdc' : '#d8604a', .235, .235, .015, 1.17 + i * .24, .86 + j * .24, B + .01);
  T.dapur.tumpul('#f6efdc', 1.5, .74, .56, 1.78, .06, -2.7, .02).kotak('#7a4a30', 1.56, .06, .62, 1.78, .79, -2.68); for (const x of [1.41, 1.78, 2.15]) T.dapur.kotak('#dfd3b4', .34, .56, .02, x, .14, -2.415).kotak('#7a4a30', .12, .02, .03, x, .6, -2.4);
  T.dapur.tumpul('#c4513c', 1.3, .34, .32, 1.62, 1.72, -2.83, .02);
  // Kamar mandi
  tegel(T.mandi, 3.35, 5.3, .03, '#dff0f2', '#6fb3c4', .3); T.mandi.kotak('#e9f3f1', 1.95, 2.5, .12, 4.325, 0, B - .06).kotak('#e9f3f1', .15, 2.5, 3.12, 5.375, 0, -1.56); for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) T.mandi.kotak((i * 3 + j) % 4 ? '#f1a39b' : '#e98d86', .235, .235, .012, 3.475 + i * .243, .04 + j * .243, B + .008);
  T.mandi.kotak('#5a9fb2', .78, .72, .08, 4.85, .03, -1.72).kotak('#5a9fb2', .08, .72, 1.1, 4.46, .03, -2.3).kotak('#8fd6e6', .74, .02, 1.1, 4.88, .64, -2.3).tabung('#e24a35', .1, .08, .12, 4.62, .76, -1.74).batang('#e24a35', .018, [4.7, .84, -1.74], [4.95, .88, -1.7]).tabung('#2f6fb0', .17, .13, .3, 4.1, .03, -.85).tabung('#8fd6e6', .15, .15, .01, 4.1, .3, -.85);
  // Kamar tidur, dindingnya segi lima
  T.kamar.bidang('#ea9a8c', [[-3.4, 2.72], [.9, 2.72], [.9, atapY(.9)], [-.8, 6.6], [-4.2, atapY(-4.2)]], .1, B - .1).kotak('#b97a4b', 4.3, .03, 3, -1.25, 2.72, -1.5); for (let i = 0; i < 8; i++) T.kamar.kotak('#a5683f', 4.3, .004, .02, -1.25, 2.75, -.2 - i * .38);
  T.kamar.bidang('#d9806f', [[-3.4, 2.72], [-3.52, 2.72], [-4.34, atapY(-4.34)], [-4.2, atapY(-4.2)]], 3.1, B - .1).bidang('#f6efdc', [[.9, 2.72], [1.05, 2.72], [1.05, atapY(1.05)], [.9, atapY(.9)]], 3.1, B - .1);
  T.kamar.tumpul('#6b3f2a', 1.7, .2, 2, -2.35, 2.86, -1.75, .03).tumpul('#f6efdc', 1.62, .2, 1.9, -2.35, 3.02, -1.72, .08).tumpul('#2f7f86', 1.66, .12, 1.2, -2.35, 3.14, -1.36, .05).tumpul('#ffffff', .62, .14, .36, -2.74, 3.2, -2.42, .07).tumpul('#ffffff', .62, .14, .36, -1.96, 3.2, -2.42, .07).bidang('#6b3f2a', [[-3.22, 2.8], [-1.48, 2.8], [-1.6, 3.72], [-3.35, 3.5]], .07, B + .03); for (const x of [-3.1, -1.6]) for (const z of [-2.6, -.85]) T.kamar.batang('#4a2c1d', .03, [x, 2.9, z], [x, 2.75, z]);
  T.kamar.tumpul('#a5683f', .5, .42, .42, -.98, 2.9, -2.72, .02); for (const x of [-1.16, -.8]) T.kamar.batang('#4a2c1d', .018, [x, 2.92, -2.6], [x, 2.75, -2.55]);
  T.kamar.tumpul('#8a5232', .95, 1.75, .5, .33, 2.8, -2.7, .02).kotak('#c98a55', .43, 1.6, .02, .1, 2.88, -2.44).kotak('#c98a55', .43, 1.6, .02, .56, 2.88, -2.44).bola('#f7b733', .025, .29, 3.7, -2.42).bola('#f7b733', .025, .37, 3.7, -2.42); jendela(T.kamar, -2.45, 4, .95, .72);
  // Ruang kerja
  T.kerja.bidang('#5e97ad', [[1.05, 2.72], [4.6, 2.72], [5.3, atapY(5.3)], [1.05, atapY(1.05)]], .1, B - .1).kotak('#b97a4b', 3.55, .03, 3, 2.825, 2.72, -1.5); for (let i = 0; i < 8; i++) T.kerja.kotak('#a5683f', 3.55, .004, .02, 2.825, 2.75, -.2 - i * .38);
  T.kerja.bidang('#4c8096', [[4.6, 2.72], [4.72, 2.72], [5.44, atapY(5.44)], [5.3, atapY(5.3)]], 3.1, B - .1);
  T.kerja.kotak('#a5683f', 1.35, .05, .6, 3.75, 3.44, -2.66).tumpul('#c98a55', .4, .3, .52, 4.2, 3.14, -2.66, .02); for (const x of [3.12, 4.38]) for (const z of [-2.9, -2.42]) T.kerja.batang('#4a2c1d', .02, [x, 3.46, z], [x + (x < 3.7 ? -.06 : .06), 2.75, z]);
  T.kerja.kotak('#6b3f2a', .9, .04, .24, 1.75, 4.05, -2.86).kotak('#6b3f2a', .9, .04, .24, 1.75, 4.42, -2.86); ['#c4513c', '#f3bb49', '#2f6b5e', '#f6efdc', '#d8604a', '#8fcbb7', '#e2a72e', '#6a3a78'].forEach((w, i) => T.kerja.kotak(w, .07, .2 + (i * 37 % 9) / 100, .17, 1.42 + i * .085, 4.09, -2.86)); T.kerja.tabung('#c4513c', .07, .055, .12, 1.55, 4.46, -2.86).bola('#4d9168', .11, 1.55, 4.65, -2.86);
  // Teras: batu alam, roster, tiang V
  T.teras.kotak('#b5432f', 2.75, .03, 3, -5.07, 0, -1.5).kotak('#f6efdc', 2.75, 3.6, .12, -5.07, 0, B - .06);
  const BATU = ['#8d8a84', '#a9a49a', '#77756f', '#bdb6a8']; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const a = -6.42 + i * .27 + (j % 2) * .1, h = .02 + j * .235, g = n => Math.sin(i * 7.1 + j * 3.7 + n) * .035; T.teras.bidang(BATU[(i * 5 + j * 3) % 4], [[a + g(1), h + g(2)], [a + .24 + g(3), h + g(4)], [a + .25 + g(5), h + .2 + g(6)], [a + .1, h + .23 + g(7)], [a + g(8), h + .19]], .05, B); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = -6.22 + i * .3, y = 1.25 + j * .3; T.teras.kotak('#3a3f63', .27, .27, .01, x, y, B + .005); for (const [dx, dy, s] of [[-.06, -.06, 1], [.06, .06, 1], [-.06, .06, -1], [.06, -.06, -1]]) T.teras.kotak('#e2a72e', .19, .035, .07, x + dx, y + .135 + dy - .0175, B + .04, 0, 0, -s * Math.PI / 4); }
  for (const z of [-.25]) T.teras.batang('#f3bb49', .06, [-6.05, 0, z], [-6.62, 3.4, z], 10).batang('#f3bb49', .06, [-5.95, 0, z], [-5.3, 4.1, z], 10);
  kursi(T.teras, -5.55, -2.1, '#3f8f80', .25); T.teras.tabung('#d8604a', .17, .12, .28, -6.2, .03, -1); for (let i = 0; i < 7; i++) T.teras.batang('#3f7d5a', .02, [-6.2, .28, -1], [-6.2 + Math.sin(i * .9) * .3, .85 + i % 3 * .1, -1 + Math.cos(i * .9) * .28]);
  T.teras.tumpul('#8a5232', .7, 1.95, .06, -4.05, .03, B + .03, .02).kotak('#c98a55', .24, .7, .02, -4.2, 1.1, B + .065).kotak('#c98a55', .24, .7, .02, -3.9, 1.1, B + .065).bola('#f7b733', .035, -4.32, .95, B + .09);
  // Lantai atas dan atap
  T.luar.kotak('#efe6d0', 9.15, .22, 3.15, .87, 2.5, -1.56).kotak('#c4513c', 9.15, .07, .02, .87, 2.57, .025).kotak('#efe6d0', .15, 2.5, .02, 5.375, 0, .012).kotak('#efe6d0', .15, 2.5, .02, .275, 0, .012).kotak('#efe6d0', .15, 2.5, .02, 3.275, 0, .012).kotak('#efe6d0', .15, 2.5, .02, -3.675, 0, .012);
  const lereng = (x0, x1) => { const n = Math.hypot(x1 - x0, atapY(x1) - atapY(x0)), a = Math.atan2(atapY(x1) - atapY(x0), x1 - x0), s = Math.round(n / .34);
    T.luar.bidang('#7a4a30', [[x0, atapY(x0)], [x1, atapY(x1)], [x1, atapY(x1) + .1], [x0, atapY(x0) + .1]], 3.7, -3.4);
    for (let i = 0; i < s; i++) { const t = (i + .5) / s, x = x0 + (x1 - x0) * t; T.luar.kotak(i % 2 ? '#a83a2a' : '#b9452f', n / s + .05, .07, 3.75, x, atapY(x) + .12, -1.53, 0, 0, a + (x0 < -.8 ? .1 : -.1)); }
    T.luar.kotak('#f6efdc', n + .06, .2, .07, (x0 + x1) / 2, (atapY(x0) + atapY(x1)) / 2 - .06, .36, 0, 0, a); };
  lereng(-6.95, -.8); lereng(-.8, 6.05); T.luar.batang('#8f2f22', .09, [-.8, 6.78, -3.42], [-.8, 6.78, .4], 10);
  T.luar.batang('#5b5f6b', .025, [1.9, 5.7, -2.4], [1.9, 7.5, -2.4]).batang('#5b5f6b', .016, [1.3, 7.3, -2.4], [2.6, 7.3, -2.4]); for (let i = 0; i < 6; i++) T.luar.batang('#5b5f6b', .012, [1.4 + i * .21, 7.3, -2.4 - .34 + i * .03], [1.4 + i * .21, 7.3, -2.4 + .34 - i * .03]);
  // Menara tandon, pisang, tiang listrik
  for (const [x, z] of [[6.35, -2.5], [7.35, -2.5], [6.35, -1.5], [7.35, -1.5]]) T.luar.batang('#6f7683', .045, [x, -.27, z], [x, 3.1, z]); for (const y of [1.2, 2.4]) T.luar.batang('#6f7683', .025, [6.35, y, -1.5], [7.35, y - .8, -1.5]).batang('#6f7683', .025, [7.35, y, -1.5], [6.35, y - .8, -1.5]);
  T.luar.kotak('#7a4a30', 1.3, .09, 1.3, 6.85, 3.08, -2).tabung('#f08a2c', .56, .56, 1.15, 6.85, 3.17, -2, 0, 0, 0, 32).tabung('#e27a1e', .3, .56, .2, 6.85, 4.32, -2, 0, 0, 0, 32).tabung('#c4661a', .16, .16, .08, 6.85, 4.52, -2); for (let i = 0; i < 4; i++) T.luar.tambah(new THREE.TorusGeometry(.565, .02, 6, 32), '#e27a1e', 6.85, 3.35 + i * .26, -2, Math.PI / 2);
  const daun = (x, z, n, t) => { T.luar.batang('#7d9b52', .09, [x, -.3, z], [x + .1, t, z], 10); for (let i = 0; i < n; i++) { const a = i / n * 6.28 + x, g = new THREE.SphereGeometry(.5, 10, 6).scale(1, .05, .3); g.translate(.5, 0, 0); g.rotateZ(.55 - (i % 3) * .5); g.rotateY(a); T.luar.tambah(g, i % 2 ? '#4d9168' : '#3f7d5a', x + .1, t, z); } }; daun(-7.6, -2.9, 7, 1.9); daun(8.3, -2.2, 6, 1.4); daun(-8.2, -1.9, 5, 1.1);
  T.luar.batang('#575b66', .07, [-7.3, -.3, -3.6], [-7.3, 6.2, -3.6], 10).batang('#575b66', .04, [-7.8, 5.8, -3.6], [-6.8, 5.8, -3.6]); for (const [x, s] of [[-7.7, .75], [-6.9, .6]]) { let p; for (let i = 0; i <= 10; i++) { const t = i / 10, q = [x + (-4.75 - x) * t, 5.8 + (3.05 - 5.8) * t - Math.sin(t * Math.PI) * s, -3.6 + .45 * t]; if (p) T.luar.batang('#2b2f3d', .012, p, q, 5); p = q; } }
  // Meteran dan MCB
  const M = V(-4.72, 1.42, B); T.teras.tumpul('#eef1ec', .5, .66, .14, M.x, M.y, B + .08, .04).kotak('#2b3a33', .34, .17, .02, M.x, M.y + .4, B + .155).kotak('#c3d2a4', .3, .13, .02, M.x, M.y + .42, B + .16); for (let i = 0; i < 6; i++) T.teras.kotak('#9aa39c', .06, .04, .02, M.x - .1 + i % 3 * .1, M.y + .24 - (i >> 1 & 1) * .07, B + .155);
  for (const [k, t] of Object.entries(T)) dunia.add(t.jadi(bahan[k]));

  // Alat
  const A = {}, nyalaN = {}; let t0 = 0;
  const alat = (id, x, y, z, bentuk, tambahan = {}) => { const g = new THREE.Group(), t = new Tumpuk(); g.position.set(x, y, z); bentuk(t); const badan = t.isi.length ? t.jadi(bahan[MENURUT[id].ruang]) : new THREE.Object3D(); g.add(badan); dunia.add(g); nyalaN[id] = 0; return A[id] = { g, badan, titik: V(x, y + (tambahan.ty || 0), z), ...tambahan }; };
  const led = (a, w, x, y, z, u = .025) => { const m = new THREE.Mesh(new THREE.SphereGeometry(u, 8, 6), pijar(w)), h = halo(w, u * 9); m.position.set(x, y, z); h.position.set(x, y, z + .03); a.g.add(m, h); a.led = [...(a.led || []), m, h]; return a; };
  const gantung = (id, sumber, w, atas) => { const p = L[sumber].pos, a = alat(id, p.x, p.y, p.z, t => { t.batang('#3a332c', .012, [0, .2, 0], [0, atas - p.y, 0]).tambah(new THREE.CylinderGeometry(.07, .3, .24, 28, 1, true), w, 0, .16, 0).tabung('#f7b733', .05, .07, .06, 0, .27, 0); }); const b = new THREE.Mesh(new THREE.SphereGeometry(.09, 14, 10), pijar('#fff')), h = halo('#ffc070', 1.7); b.position.y = h.position.y = .06; a.g.add(b, h); Object.assign(a, { bohlam: b, halo: h, sumber }); };
  gantung('lampu_teras', 'teras', '#c4513c', atapY(-5)); gantung('lampu_tamu', 'tamu', '#e2a72e', 2.5); gantung('lampu_dapur', 'dapur', '#2f6b5e', 2.5); gantung('lampu_mandi', 'mandi', '#f6efdc', 2.5); gantung('lampu_kamar', 'kamar', '#2f7f86', atapY(-.9)); gantung('lampu_kerja', 'kerja', '#c4513c', atapY(2.75));
  const layar = (a, l, h, x, y, z, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), pijar('#fff')); m.position.set(x, y, z); m.rotation.x = rx; a.g.add(m); a.layar = m; return a; };
  layar(alat('tv', -.75, .62, -2.66, t => t.tumpul('#26232a', 1.06, .62, .07, 0, .06, 0, .03).kotak('#26232a', .4, .06, .2, 0, 0, 0), { ty: .35, sumber: 'tv' }), .98, .54, 0, .37, .037);
  const kipas = alat('kipas', -1.95, .03, -2.35, t => t.tabung('#2f7f86', .2, .22, .05, 0, 0, 0).batang('#dfe5e2', .022, [0, .05, 0], [0, .98, 0]), { ty: 1.05 }); { const k = new THREE.Group(), s = new Tumpuk(), b = new Tumpuk(); s.tambah(new THREE.TorusGeometry(.3, .014, 6, 32), '#dfe5e2').tambah(new THREE.TorusGeometry(.17, .008, 6, 24), '#dfe5e2').tabung('#2f7f86', .08, .08, .16, 0, -.08, -.12, Math.PI / 2); for (let i = 0; i < 8; i++) s.batang('#dfe5e2', .007, [0, 0, .03], [Math.cos(i * .785) * .3, Math.sin(i * .785) * .3, 0], 4); for (let i = 0; i < 3; i++) { const g = new THREE.SphereGeometry(.13, 10, 6).scale(1, .62, .06); g.rotateX(.4); g.translate(.14, 0, 0); g.rotateZ(i * 2.094); b.tambah(g, '#e2a72e'); } kipas.kepala = k; kipas.baling = b.jadi(bahan.tamu); k.add(s.jadi(bahan.tamu), kipas.baling); k.position.y = 1.08; kipas.g.add(k); }
  led(alat('wifi', -1.42, .62, -2.62, t => t.tumpul('#f6f4ee', .3, .06, .2, 0, 0, 0, .02).batang('#f6f4ee', .012, [-.12, .05, -.07], [-.17, .34, -.09]).batang('#f6f4ee', .012, [.12, .05, -.07], [.17, .34, -.09]), { ty: .1 }), '#5dff8f', -.05, .035, .105, .016);
  led(alat('kulkas', 2.85, .03, -2.66, t => { t.tumpul('#e24a35', .6, 1.56, .58, 0, 0, 0, .09).kotak('#8f2f22', .6, .012, .01, 0, 1.04, .288).tumpul('#f6efdc', .035, .3, .04, -.21, .66, .31, .015).tumpul('#f6efdc', .035, .2, .04, -.21, 1.14, .31, .015); }, { ty: .85 }), '#8dffb0', .2, 1.42, .3, .018);
  const nasi = led(alat('nasi', 1.32, .85, -2.62, t => t.tabung('#f6f4ee', .17, .15, .2, 0, .01, 0, 0, 0, 0, 28).bola('#f1a39b', .172, 0, .21, 0, 1, .55, 1).tumpul('#6b3f2a', .1, .025, .05, 0, .3, 0, .01).kotak('#c4513c', .11, .08, .02, 0, .05, .155), { ty: .16 }), '#ff6b3d', 0, .09, .172, .02); A.hangat = { ...nasi, titik: V(1.32, 1.01, -2.6) }; nyalaN.hangat = 0;
  led(alat('dispenser', .68, .03, -2.7, t => t.tumpul('#f6f4ee', .36, .95, .36, 0, 0, 0, .04).kotak('#3a4a55', .24, .2, .02, 0, .58, .18).tabung('#6fb8dd', .15, .15, .34, 0, 1.02, 0, 0, 0, 0, 24).tabung('#6fb8dd', .07, .14, .1, 0, .94, 0), { ty: .75 }), '#ff5a3d', -.06, .86, .185, .02);
  const mw = alat('microwave', 2.26, .85, -2.68, t => t.tumpul('#34343c', .5, .3, .34, 0, 0, 0, .03).kotak('#6b6f7a', .1, .22, .01, .18, .04, .172), { ty: .16 }); layar(mw, .3, .2, -.06, .15, .176);
  alat('blender', 1.8, .85, -2.6, t => t.tabung('#c4513c', .08, .1, .13, 0, 0, 0).tabung('#cfe8ea', .1, .07, .22, 0, .13, 0).tabung('#c4513c', .09, .1, .04, 0, .35, 0), { ty: .2 });
  const cuci = led(alat('cuci', 3.83, .03, -2.58, t => t.tumpul('#f6f8f8', .66, .86, .62, 0, 0, 0, .05).kotak('#2f6fb0', .56, .1, .02, 0, .7, .305).tambah(new THREE.TorusGeometry(.2, .03, 8, 32), '#aab4b8', 0, .38, .315), { ty: .45 }), '#5dc8ff', .22, .75, .32, .018); { const b = new Tumpuk(); b.tambah(new THREE.CircleGeometry(.19, 28), '#7fc4dd'); [['#e24a35', 0], ['#f7b733', 2.1], ['#f6f4ee', 4.2]].forEach(([w, a]) => b.tambah(new THREE.CircleGeometry(.075, 14), w, Math.cos(a) * .095, Math.sin(a) * .095, .006)); cuci.tabung = b.jadi(bahan.mandi, false); cuci.tabung.position.set(0, .38, .32); cuci.g.add(cuci.tabung); }
  led(alat('heater', 4.62, 1.36, -2.82, t => t.tumpul('#f6f8f8', .62, .36, .3, 0, 0, 0, .12).batang('#aab4b8', .014, [.2, .02, 0], [.2, -.35, .02]).tabung('#aab4b8', .07, .02, .05, .2, -.42, .04), { ty: .18 }), '#ff5a3d', -.2, .1, .15, .02);
  const ac = led(alat('ac', -.95, 4.98, -2.82, t => t.tumpul('#f8faf9', 1.02, .3, .26, 0, 0, 0, .07).kotak('#c9d3d3', .86, .035, .02, 0, .04, .125), { ty: .15 }), '#7fffd0', .4, .2, .135, .016); ac.angin = [0, 1, 2, 3].map(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.17, .75), new THREE.MeshBasicMaterial({ color: '#c8f4ff', transparent: true, opacity: 0, depthWrite: false, side: 2 })); m.position.set(-.33 + i * .22, -.35, .25); m.rotation.x = -.45; ac.g.add(m); return m; });
  layar(alat('hp', -.98, 3.32, -2.64, t => t.tumpul('#26232a', .17, .3, .02, 0, .03, 0, .01, -.35).tumpul('#c4513c', .12, .05, .1, 0, 0, -.04, .01), { ty: .15, sumber: 'hp' }), .14, .25, 0, .185, .016, -.35);
  layar(alat('laptop', 3.62, 3.49, -2.6, t => t.tumpul('#aab4b8', .52, .025, .34, 0, 0, .06, .01).tumpul('#8f9aa0', .52, .36, .02, 0, .01, -.14, .01, -.2), { ty: .2, sumber: 'laptop' }), .47, .3, 0, .2, -.128, -.2);
  const strika = alat('setrika', 2.35, 3.4, -1.75, t => t.tumpul('#f1a39b', 1.35, .06, .4, 0, 0, 0, .03).batang('#dfe5e2', .02, [-.4, .02, .1], [.38, -.64, .12]).batang('#dfe5e2', .02, [.4, .02, -.1], [-.38, -.64, -.12]).kotak('#f6efdc', .62, .012, .34, .1, .062, 0).kotak('#2f7f86', .1, .013, .34, .1, .063, 0), { ty: .2 }); { const b = new Tumpuk(); b.bidang('#dfe5e2', [[-.16, -.08], [.06, -.08], [.17, 0], [.06, .08], [-.16, .08]], .03, 0); for (const g of b.isi) g.rotateX(-Math.PI / 2); b.tumpul('#e24a35', .26, .08, .12, -.02, .03, 0, .03).batang('#26232a', .018, [-.12, .17, 0], [.08, .17, 0]).batang('#26232a', .014, [-.12, .17, 0], [-.12, .1, 0]).batang('#26232a', .014, [.08, .17, 0], [.06, .1, 0]); strika.besi = b.jadi(bahan.kerja); strika.besi.position.set(-.2, .075, 0); strika.g.add(strika.besi); led(strika, '#ff6b3d', -.2, .16, .07, .014); }
  const pompa = alat('pompa', 6.05, -.27, -.7, t => t.kotak('#6f7683', .5, .06, .3, 0, 0, 0).tabung('#2f6fb0', .13, .13, .34, .03, .02, 0, 0, 0, Math.PI / 2).tabung('#e24a35', .15, .15, .1, -.2, .14, 0, 0, 0, Math.PI / 2).tabung('#5b5f6b', .05, .05, .12, -.2, .3, 0), { ty: .3 });
  const pipa = buatKabel([V(5.85, .1, -.7), V(5.85, .5, -.7), V(6.85, .5, -1.2), V(6.85, 3.2, -1.3), V(6.85, 4.2, -1.36), V(6.85, 4.4, -1.7)], '#58c7ff'); pipa.scale.setScalar(1); pipa.userData.u.uMati.value.set('#dfe5e2'); dunia.add(pipa);
  // Uap untuk magic com dan setrika
  const uap = (a, x, y, z) => { a.uap = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0, depthWrite: false })); m.userData = { i, x, y, z }; a.g.add(m); return m; }); }; uap(nasi, .02, .32, 0); uap(strika, 0, .22, 0);
  // Kucing, matanya terlihat waktu gelap
  { const t = new Tumpuk(); t.bola('#f08a2c', .2, -1.45, .16, -.95, 1.35, .72, .9).bola('#f08a2c', .125, -1.17, .27, -.88).tambah(new THREE.ConeGeometry(.045, .09, 4), '#e27a1e', -1.23, .4, -.88).tambah(new THREE.ConeGeometry(.045, .09, 4), '#e27a1e', -1.11, .4, -.88).bola('#f6efdc', .06, -1.15, .24, -.79, 1, .7, .8).batang('#e27a1e', .035, [-1.7, .1, -.95], [-1.62, .08, -.68]).batang('#e27a1e', .03, [-1.62, .08, -.68], [-1.4, .08, -.66]); dunia.add(t.jadi(bahan.tamu)); }
  const mata = new THREE.Group(); for (const x of [-1.205, -1.12]) { const m = new THREE.Mesh(new THREE.SphereGeometry(.02, 8, 6), pijar('#c9ff6b')), h = halo('#c9ff6b', .16); m.position.set(x, .3, -.768); h.position.set(x, .3, -.75); mata.add(m, h); } dunia.add(mata);
  // Tuas MCB dan lampu kedip meteran
  const tuas = new THREE.Mesh(new THREE.BoxGeometry(.07, .12, .06), pijar('#2f6fb0')), kedip = new THREE.Mesh(new THREE.SphereGeometry(.022, 8, 6), pijar('#ff3b2f')), kedipHalo = halo('#ff3b2f', .4); tuas.position.set(M.x + .34, M.y + .3, B + .13); kedip.position.set(M.x + .17, M.y + .3, B + .17); kedipHalo.position.copy(kedip.position).setZ(B + .2);
  { const t = new Tumpuk(); t.tumpul('#f6f4ee', .16, .34, .12, M.x + .34, M.y + .16, B + .06, .015); dunia.add(t.jadi(bahan.teras), tuas, kedip, kedipHalo); }

  // Kabel tiap alat: meteran, naik ke jalur ruang, lalu turun ke alat.
  const kabel = {}; ALAT.forEach((d, i) => { const a = A[d.id], p = a.titik, z = B + .035, atas = p.y > 2.7, y = (atas ? 4.36 : 1.98) - (i % 11) * .019, x0 = M.x + .1 + (i % 11) * .012, naik = -3.32 + (i % 11) * .024, lampu = d.id.startsWith('lampu');
    const jalur = [V(x0, M.y + .6, z)]; if (d.ruang === 'teras') jalur.push(V(x0, 2.9, z), V(p.x, 2.9, z), V(p.x, atapY(p.x) - .05, z), V(p.x, atapY(p.x) - .05, p.z));
    else { const y1 = atas ? 2.3 - (i % 11) * .024 : y; jalur.push(V(x0, y1, z)); if (atas) jalur.push(V(naik, y1, z), V(naik, y, z)); const langitan = atas ? atapY(p.x) - .06 : 2.46; jalur.push(V(p.x, y, z)); if (lampu) jalur.push(V(p.x, langitan, z), V(p.x, langitan, p.z), V(p.x, p.y + .3, p.z)); else if (d.ruang === 'luar') jalur.push(V(p.x, .2, z), V(p.x, .05, p.z)); else jalur.push(V(p.x, p.y, z), V(p.x, p.y, Math.min(p.z, -2.7))); }
    kabel[d.id] = buatKabel(jalur); dunia.add(kabel[d.id]); });

  // Keadaan yang diatur dari luar
  const K = { jam: 18.4, listrik: true, nyala: new Set(), ada: new Set(ALAT.map(a => a.id)), watt: {}, konstanta: 1600, fokus: null, goyang: 0, turun: 0, geserX: 0, geserY: 0 };
  let listrikN = 1, lebar = 1, tinggi = 1, jamBayang = -9, kedipFase = 0, kedipN = 0, S = suasana(K.jam); const pandang = { x: 0, y: 2.9, jarak: 40, putar: 0, tunduk: 0 };
  const luaran = V(0, 0, 0), _v = V(0, 0, 0);
  const bingkai = () => { const sempit = lebar / tinggi < 1.25, k = K.fokus ? KOTAK[K.fokus] : sempit ? [-6.75, 7.3, -.9, 7.3] : [-7.9, 8.2, -.95, 7.5], b = K.fokus ? .25 : 0, l = k[1] - k[0] + b * 2, t = k[3] - k[2] + b * 2, tg = Math.tan(kamera.fov * Math.PI / 360); const jarak = Math.max(t / 2 / tg, l / 2 / tg / kamera.aspect) + (K.fokus ? 2.6 : 1.2); return { x: (k[0] + k[1]) / 2, y: (k[2] + k[3]) / 2 + (K.fokus ? .1 : sempit ? (jarak * tg - t / 2) * .35 : .15), jarak }; };
  const ukur = () => { const b = kanvas.parentElement.getBoundingClientRect(); lebar = b.width; tinggi = b.height; r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(lebar, tinggi, false); kamera.aspect = lebar / tinggi; kamera.updateProjectionMatrix(); langit.material.uniforms.uAspek.value = kamera.aspect; Object.assign(pandang, bingkai()); };
  const lunak = (a, b, laju, dt) => a + (b - a) * (1 - Math.exp(-laju * dt));

  function gambar(t, dt) {
    S = suasana(K.jam % 24); const u = langit.material.uniforms, gel = S.gelap; t0 = t;
    u.uPusat.value.set(-.82 + S.p * 1.64, .1 + Math.sin(S.p * Math.PI) * .62); u.uDalam.value.copy(S.dalam); u.uTengah.value.copy(S.tengah); u.uLuar.value.copy(S.luar); u.uBulan.value = lunak(u.uBulan.value, S.siang ? 0 : 1, 4, dt); u.uWaktu.value = tenang ? 0 : t;
    surya.color.copy(S.sinar); surya.intensity = S.kuat * 1.15; surya.position.set((S.p - .5) * -15, 5.5 + Math.sin(S.p * Math.PI) * 3.5, 15); sekitar.color.copy(S.sekitar); sekitar.groundColor.copy(S.luar).lerp(S.sekitar, .35); sekitar.intensity = S.kuatSekitar; kaca.color.copy(S.tengah).lerp(S.luar, .3);
    if (Math.abs(K.jam - jamBayang) > .12) { jamBayang = K.jam; r.shadowMap.needsUpdate = true; }
    listrikN = K.listrik ? lunak(listrikN, K.turun > 0 ? .45 + .3 * Math.sin(t * 60) : 1, 14, dt) : lunak(listrikN, 0, 30, dt); K.turun = Math.max(0, K.turun - dt);
    let tarik = 0;
    for (const d of ALAT) { const id = d.id, a = A[id], on = K.listrik && K.ada.has(id) && K.nyala.has(id); nyalaN[id] = lunak(nyalaN[id], on ? 1 : 0, on ? 9 : 22, dt); if (on) tarik += K.watt[id] || d.watt; const k = kabel[id]; k.visible = K.ada.has(id); k.userData.u.uN.value = nyalaN[id] * listrikN; k.userData.u.uFase.value = (k.userData.u.uFase.value + dt * (.35 + Math.sqrt(K.watt[id] || d.watt) * .075)) % 1000; if (id !== 'hangat' && id !== 'nasi') a.g.visible = K.ada.has(id); }
    A.nasi.g.visible = K.ada.has('nasi') || K.ada.has('hangat');
    for (const id in A) { const a = A[id], n = nyalaN[id] * listrikN;
      if (a.bohlam) { a.bohlam.material.color.setRGB(.55 + n * .45, .52 + n * .4, .46 + n * .22); a.halo.material.opacity = n * (.35 + gel * .6); }
      if (a.sumber) { const l = L[a.sumber], g = id === 'tv' && !tenang ? .75 + .25 * Math.sin(t * 5.3) * Math.sin(t * 2.1 + 1) : 1; l.n = n; l.cahaya.copy(l.warna).multiplyScalar(l.kuat * n * g * (.22 + .78 * gel)); }
      if (a.led && id !== 'nasi' && id !== 'hangat') { const c = id === 'wifi' && !tenang ? (Math.sin(t * 9) * Math.sin(t * 5.7) > -.2 ? 1 : .2) : 1; a.led.forEach(m => { m.visible = n > .05; if (m.isSprite) m.material.opacity = n * c; else m.material.color.setScalar(c).multiply(_w.set(m.userData.w ??= '#' + m.material.color.getHexString())); }); }
      if (a.layar) { if (id === 'tv') a.layar.material.color.setHSL(.55 + (tenang ? 0 : Math.floor(t * .7) * .137 % 1) * .5, .55, .06 + n * (.52 + (tenang ? 0 : .08 * Math.sin(t * 7)))); else a.layar.material.color.set(id === 'microwave' ? '#ffb84d' : '#bfe6ff').multiplyScalar(.07 + n * .93); } }
    const nN = nyalaN.nasi * listrikN, hN = nyalaN.hangat * listrikN; A.nasi.led.forEach(m => { m.visible = nN > .05 || hN > .05; m.material.color.set(nN > .5 ? '#ff5a3d' : '#ffb52e'); if (m.isSprite) m.material.opacity = Math.max(nN, hN); });
    if (!tenang) {
      kipas.laju = lunak(kipas.laju || 0, nyalaN.kipas * listrikN, 1.6, dt); kipas.baling.rotation.z -= kipas.laju * dt * 26; kipas.kepala.rotation.y = Math.sin(t * .7) * .55 * Math.min(1, kipas.laju * 1.2);
      cuci.tabung.rotation.z -= nyalaN.cuci * dt * 5; cuci.g.position.x = 3.83 + Math.sin(t * 47) * .008 * nyalaN.cuci; pompa.g.position.y = -.27 + Math.sin(t * 70) * .006 * nyalaN.pompa; A.blender.g.position.x = 1.8 + Math.sin(t * 60) * .006 * nyalaN.blender; A.kulkas.g.rotation.z = Math.sin(t * 50) * .0012 * nyalaN.kulkas;
      strika.besi.position.x = lunak(strika.besi.position.x, nyalaN.setrika > .3 ? .1 + Math.sin(t * 1.9) * .34 : -.45, 8, dt); strika.led.forEach(m => { m.position.x = strika.besi.position.x; });
      for (const [a, n] of [[nasi, nN], [strika, nyalaN.setrika * listrikN]]) for (const m of a.uap) { const f = (t * .55 + m.userData.i / 3) % 1; m.position.set(m.userData.x + (a === strika ? strika.besi.position.x : 0) + Math.sin(f * 6 + m.userData.i) * .05, m.userData.y + f * .55, m.userData.z); m.scale.setScalar(.5 + f * 1.5); m.material.opacity = n * .5 * Math.sin(f * Math.PI); }
      ac.angin.forEach((m, i) => { m.material.opacity = nyalaN.ac * listrikN * (.12 + .1 * Math.sin(t * 3 + i * 1.7)); m.position.y = -.35 - .05 * Math.sin(t * 3 + i * 1.7); });
    }
    pipa.userData.u.uN.value = nyalaN.pompa * listrikN; pipa.userData.u.uFase.value = (pipa.userData.u.uFase.value + dt * .9) % 1000;
    mata.visible = Math.sin(t * .9) > -.97; const seram = Math.max(0, gel - Math.max(L.tamu.n, L.tv.n * .8) * 1.4); mata.children.forEach(m => { m.material.transparent = true; m.material.opacity = seram; });
    // Kedip meteran memakai laju sebenarnya: konstanta x watt / 3,6 juta kali per detik.
    kedipFase += tarik * K.konstanta / 3.6e6 * dt; if (kedipFase >= 1) { kedipFase %= 1; kedipN = 1; } kedipN = Math.max(0, kedipN - dt * 7); kedip.material.color.setRGB(.35 + kedipN * .65, .08 + kedipN * .2, .06 + kedipN * .15); kedipHalo.material.opacity = kedipN;
    tuas.position.y = lunak(tuas.position.y, M.y + (K.listrik ? .37 : .27), 26, dt);
    const b = bingkai(), l = tenang ? 60 : 4.5; pandang.x = lunak(pandang.x, b.x, l, dt); pandang.y = lunak(pandang.y, b.y, l, dt); pandang.jarak = lunak(pandang.jarak, b.jarak, l, dt); pandang.putar = lunak(pandang.putar, K.geserX * .2, 5, dt); pandang.tunduk = lunak(pandang.tunduk, K.geserY * .07, 5, dt); K.goyang = Math.max(0, K.goyang - dt * 2.2);
    const g = tenang ? 0 : K.goyang * K.goyang, th = .17 + pandang.tunduk; luaran.set(pandang.x + Math.sin(pandang.putar) * Math.cos(th) * pandang.jarak + Math.sin(t * 71) * g * .3, pandang.y + Math.sin(th) * pandang.jarak + Math.sin(t * 83) * g * .3, Math.cos(pandang.putar) * Math.cos(th) * pandang.jarak); kamera.position.copy(luaran); kamera.lookAt(pandang.x, pandang.y, -1);
    r.render(dunia, kamera);
  }
  const _w = new THREE.Color();
  const kePx = id => { _v.copy(A[id].titik).project(kamera); return [(_v.x + 1) / 2 * lebar, (1 - _v.y) / 2 * tinggi]; };
  function pilih(x, y, jangkau = 26) {
    let dekat = null, d0 = jangkau; const ada = [...K.ada].filter(id => id !== 'hangat' || !K.ada.has('nasi') || K.nyala.has('hangat'));
    for (const id of ada) { const [a, b] = kePx(id), d = Math.hypot(a - x, b - y); if (d < d0) { d0 = d; dekat = id; } }
    if (dekat) return { alat: dekat };
    const s = new THREE.Raycaster(); s.setFromCamera(new THREE.Vector2(x / lebar * 2 - 1, 1 - y / tinggi * 2), kamera); const o = s.ray.at((-1.5 - s.ray.origin.z) / s.ray.direction.z, V(0, 0, 0));
    for (const [k, [a, z, b, t]] of Object.entries(KOTAK)) if (o.x > a && o.x < z && o.y > b && o.y < t) return { ruang: k };
    return {};
  }
  // Terang warna langit di satu titik layar, mengikuti rumus lingkaran di bahan.js.
  const terangLangit = (x, y) => { const p = langit.material.uniforms.uPusat.value, a = kamera.aspect, k = Math.min(6, Math.floor(Math.hypot((x / lebar * 2 - 1 - p.x) * Math.max(a, 1), (1 - y / tinggi * 2 - p.y) * Math.max(1 / a, 1)) * 3.1)) / 6; _w.copy(k < .5 ? S.dalam : S.tengah).lerp(k < .5 ? S.tengah : S.luar, k < .5 ? k * 2 : k * 2 - 1); return _w.r * .21 + _w.g * .72 + _w.b * .07; };
  return { K, gambar, ukur, terangLangit, pilih, kePx, suasana: () => S, pxPerMeter: () => tinggi / (2 * Math.tan(kamera.fov * Math.PI / 360) * pandang.jarak), perender: r };
}
