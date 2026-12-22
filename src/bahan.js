// Bahan, bentuk dasar, dan langit. Gaya: poster cetak 1950-an, warna datar.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Tiap ruang punya bahan sendiri yang hanya menerima lampu ruang itu, jadi cahaya tidak menembus dinding.
export function bahanRuang(sumber) {
  const u = { uLampuPos: { value: [0, 1, 2, 3].map(i => sumber[i]?.pos || new THREE.Vector3()) }, uLampuWarna: { value: [0, 1, 2, 3].map(i => sumber[i]?.cahaya || new THREE.Color(0)) } };
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.fragmentShader = 'uniform vec3 uLampuPos[4];\nuniform vec3 uLampuWarna[4];\n' + s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      for (int i = 0; i < 4; i++) {
        vec3 ke = (viewMatrix * vec4(uLampuPos[i], 1.)).xyz + vViewPosition;
        reflectedLight.indirectDiffuse += diffuseColor.rgb * uLampuWarna[i] * (.34 + .66 * max(dot(normalize(ke), normal), 0.)) / (1. + dot(ke, ke) * .3);
      }`);
  };
  m.customProgramCacheKey = () => 'ruang';
  return m;
}

const warnaDari = new Map();
const warna = w => { if (!warnaDari.has(w)) warnaDari.set(w, new THREE.Color(w)); return warnaDari.get(w); };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), SATU = new THREE.Vector3(1, 1, 1);

// Mengumpulkan banyak bentuk menjadi satu mesh supaya ringan di HP.
export class Tumpuk {
  constructor() { this.isi = []; }
  tambah(g, w, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    g = g.index ? g.toNonIndexed() : g.clone(); g.deleteAttribute('uv');
    const n = g.attributes.position.count, c = warna(w), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    g.applyMatrix4(_m.compose(new THREE.Vector3(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), SATU)); this.isi.push(g); return this;
  }
  // x dan z di tengah, y di alas.
  kotak(w, l, t, d, x, y, z, rx, ry, rz) { return this.tambah(new THREE.BoxGeometry(l, t, d), w, x, y + t / 2, z, rx, ry, rz); }
  tumpul(w, l, t, d, x, y, z, r = .05, rx, ry, rz) { return this.tambah(new RoundedBoxGeometry(l, t, d, 3, Math.min(r, l / 2, t / 2, d / 2)), w, x, y + t / 2, z, rx, ry, rz); }
  tabung(w, r1, r2, t, x, y, z, rx, ry, rz, sisi = 18) { return this.tambah(new THREE.CylinderGeometry(r1, r2, t, sisi), w, x, y + t / 2, z, rx, ry, rz); }
  bola(w, r, x, y, z, sx = 1, sy = 1, sz = 1) { return this.tambah(new THREE.SphereGeometry(r, 18, 12).scale(sx, sy, sz), w, x, y, z); }
  bidang(w, titik, tebal, z) { return this.tambah(new THREE.ExtrudeGeometry(new THREE.Shape(titik.map(p => new THREE.Vector2(...p))), { depth: tebal, bevelEnabled: false }), w, 0, 0, z); }
  batang(w, r, a, b, sisi = 8) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), sisi);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); return this.tambah(g, w, ...A.add(B).multiplyScalar(.5).toArray());
  }
  jadi(bahan, bayang = true) { const m = new THREE.Mesh(mergeGeometries(this.isi), bahan); m.castShadow = bayang; m.receiveShadow = true; return m; }
}

// Warna langit per jam: lingkar dalam, tengah, luar, cahaya matahari, kekuatannya, cahaya sekitar, kekuatannya.
const LANGIT = [
  [0, '#4b5aa3', '#2a3476', '#151b45', '#8fa4ff', .5, '#5a68b8', .62], [4.4, '#4b5aa3', '#2a3476', '#151b45', '#8fa4ff', .5, '#5a68b8', .62],
  [5.6, '#ffd28a', '#e87f82', '#4a4a93', '#ffb58a', 1.2, '#a28bc0', 1.1], [7.5, '#fff0b4', '#a8dccb', '#63b8b4', '#ffe6b8', 2.4, '#e6efe6', 1.9],
  [12, '#fff5cc', '#9bd9d0', '#4fadb0', '#fff3d8', 2.6, '#f0f3ea', 2.1], [15.8, '#ffe7a0', '#f3bf7c', '#62ada8', '#ffdca0', 2.5, '#efe4cf', 1.9],
  [17.7, '#ffc45e', '#ec6a4c', '#6a3a78', '#ff9d62', 1.5, '#b783a0', 1.05], [18.9, '#8a62ad', '#41408c', '#1b2152', '#9a92ff', .55, '#6a62b4', .7], [24, '#4b5aa3', '#2a3476', '#151b45', '#8fa4ff', .5, '#5a68b8', .62],
].map(b => b.map(x => typeof x === 'string' ? new THREE.Color(x) : x));
export function suasana(jam) {
  const i = Math.max(1, LANGIT.findIndex(b => b[0] >= jam)), a = LANGIT[i - 1], b = LANGIT[i], t = (jam - a[0]) / (b[0] - a[0] || 1);
  const c = a.map((x, k) => x.isColor ? x.clone().lerp(b[k], t) : x + (b[k] - x) * t);
  const siang = jam > 5.2 && jam < 18.3, p = siang ? (jam - 5.2) / 13.1 : ((jam + 24 - 18.3) % 24) / 10.9;
  return { dalam: c[1], tengah: c[2], luar: c[3], sinar: c[4], kuat: c[5], sekitar: c[6], kuatSekitar: c[7], siang, p, gelap: 1 - THREE.MathUtils.clamp((c[5] - .5) / 1.6, 0, 1) };
}

export function buatLangit() {
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false,
    uniforms: { uPusat: { value: new THREE.Vector2() }, uAspek: { value: 1 }, uDalam: { value: new THREE.Color() }, uTengah: { value: new THREE.Color() }, uLuar: { value: new THREE.Color() }, uBulan: { value: 0 }, uWaktu: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: `varying vec2 vP; uniform vec2 uPusat; uniform float uAspek, uBulan, uWaktu; uniform vec3 uDalam, uTengah, uLuar;
      vec3 pita(float k){ float t = clamp(k / 6., 0., 1.); return t < .5 ? mix(uDalam, uTengah, t * 2.) : mix(uTengah, uLuar, t * 2. - 1.); }
      float acak(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      void main(){
        vec2 p = (vP - uPusat) * vec2(max(uAspek, 1.), max(1. / uAspek, 1.));
        float d = length(p) * 3.1, k = floor(d), h = fwidth(d);
        vec3 c = mix(pita(k), pita(k + 1.), smoothstep(1. - h, 1., fract(d)));
        // bintang bersudut delapan, khas hiasan zaman itu
        vec2 s = vP * vec2(uAspek, 1.) * 4.5, sel = floor(s), f = fract(s) - .5; float r = acak(sel);
        f -= (vec2(acak(sel + 3.), acak(sel + 7.)) - .5) * .6; float a = pow(sqrt(abs(f.x)) + sqrt(abs(f.y)), 2.) * (5. + 5. * acak(sel + 11.)), a2 = pow(sqrt(abs(f.x + f.y)) + sqrt(abs(f.x - f.y)), 2.) * 12.;
        float b = smoothstep(1.08, .85, min(a, a2)) * step(.62, r) * uBulan * step(-.1, vP.y) * (1. - step(.42, vP.y) * step(.38, abs(vP.x - .27))) * (.65 + .35 * sin(uWaktu * (.6 + r) + r * 40.));
        c = mix(c, vec3(1., .93, .72), b * step(1.2, d));
        float bola = smoothstep(.5 + h, .5, d), sabit = smoothstep(.44, .44 + h, length(p - vec2(.055, .035)) * 3.1);
        c = mix(c, mix(vec3(1., .86, .42), vec3(1., .95, .78), uBulan), bola * mix(1., sabit, uBulan));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` });
  const l = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); l.frustumCulled = false; l.renderOrder = -10; return l;
}

// Kabel: garis gelap saat mati, denyut kuning yang lajunya mengikuti watt saat menyala.
export function buatKabel(titik, warnaNyala = '#ffc93c') {
  const g = [], h = []; let s = 0;
  for (let i = 1; i < titik.length; i++) {
    const a = titik[i - 1], b = titik[i], d = b.clone().sub(a), n = d.length(); if (n < 1e-4) continue;
    for (const [daftar, r, sisi] of [[g, .013, 5], [h, .042, 6]]) {
      const c = new THREE.CylinderGeometry(r, r, n + r, sisi, 1, true); c.deleteAttribute('normal');
      const j = new Float32Array(c.attributes.position.count); for (let k = 0; k < j.length; k++) j[k] = s + n * (c.attributes.position.getY(k) / (n + r) + .5);
      c.setAttribute('jarak', new THREE.BufferAttribute(j, 1)); c.deleteAttribute('uv');
      c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); c.translate(...a.clone().add(b).multiplyScalar(.5).toArray()); daftar.push(c);
    }
    s += n;
  }
  const u = { uN: { value: 0 }, uFase: { value: 0 }, uW: { value: new THREE.Color(warnaNyala) }, uMati: { value: new THREE.Color('#4a4038') } };
  const buat = (isi, halo) => new THREE.Mesh(mergeGeometries(isi), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: !halo, blending: halo ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: 'attribute float jarak; varying float vJ; void main(){ vJ = jarak; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying float vJ; uniform float uN, uFase; uniform vec3 uW, uMati; void main(){
      float d = smoothstep(.55, 1., fract(vJ * .9 - uFase)); ${halo ? 'gl_FragColor = vec4(uW, uN * (.07 + .5 * d));' : 'gl_FragColor = vec4(mix(uMati, mix(uW, vec3(1., .96, .8), d), uN), mix(.55, 1., uN));'}
      #include <colorspace_fragment>
    }` }));
  const grup = new THREE.Group(); grup.add(buat(g, false), buat(h, true)); grup.userData = { u, panjang: s }; return grup;
}

export const pijar = (w, o = 1) => new THREE.MeshBasicMaterial({ color: w, transparent: o < 1, opacity: o });
let _kabut;
export function halo(w, besar) {
  if (!_kabut) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.35, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); _kabut = new THREE.CanvasTexture(c); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: _kabut, color: w, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(besar); return s;
}
