# Jeglek

Simulator listrik rumah. Samakan isi rumah jengki ini dengan rumahmu, lalu lihat token habis kapan, alat mana yang paling makan listrik, dan jam berapa MCB bakal turun.

**Live:** https://jeglek.vercel.app

## Yang bisa dilakukan

- **Hitung token.** Pilih daya rumah dan nominal token, langsung terlihat berapa kWh dan tahan sampai tanggal berapa.
- **Putar sehari.** Matahari bergerak, alat menyala sesuai jadwalnya, dan listrik padam di jam yang kelebihan beban.
- **Saran yang dihitung dari rumahmu.** Alat mana yang sebaiknya digeser jamnya, dan berapa rupiah yang dihemat.
- **Cek meteran.** Ketuk tombol tiap lampu meteran berkedip untuk mengukur watt yang sebenarnya terpakai. Berguna untuk mencari watt asli satu alat atau listrik yang bocor.
- **Salin tautan.** Isi rumah tersimpan di tautan itu sendiri. Tidak ada akun, database, atau data yang dikirim ke server.

## Cara menghitung

| Hal | Rumus |
| --- | --- |
| kWh dari token | nominal ÷ (1 + pajak daerah) ÷ tarif |
| Pemakaian alat | watt × jam × bagian waktu alat menarik daya |
| MCB turun | beban melewati daya rumah, atau tarikan awal motor lebih dari 2,5 kali daya |
| Watt dari kedip meteran | 3.600.000 × jumlah kedip ÷ (imp/kWh × detik) |

Tarif bawaan berlaku Oktober sampai Desember 2026 dan ditinjau pemerintah tiap tiga bulan. Kalau berubah, perbarui `GOLONGAN` dan `TARIF_SAMPAI` di `src/hitung.js`. Watt bawaan adalah perkiraan; angka yang benar ada di label alat.

## Menjalankan

```
npm install
npm run dev     # http://localhost:4173
npm test
```

Three.js dan esbuild, tanpa kerangka lain. Rumah, alat, dan bunyinya dibuat dari kode, tanpa berkas model atau suara.
