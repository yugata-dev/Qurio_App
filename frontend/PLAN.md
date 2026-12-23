# PLAN — Sisa pekerjaan Qurio (per 23 Desember 2026)

Catatan untuk eksekutor berikutnya: file ini disiapkan di folder plan
(`C:\Users\Elitebook\.opencode\plan\PLAN.md`). Setelah switch ke agent
implementasi, pindahkan isinya ke `frontend/PLAN.md`, lalu commit dan push
seluruh perubahan sesi ini (termasuk file ini) sesuai instruksi pengguna.

## Status terakhir yang terverifikasi

- Skor audit design system Figma: **73/100**
  (tokens 79, contrast 97, typography 32, components 100, styles 28, naming 94).
- Warna terikat variable: **1.666/1.908** nilai.
- Variable angka terikat: **2.928/3.890** nilai.
- Teks memakai text style: **285/892**.
- Kontras: **824/849 teks lulus** WCAG AA.
- Halaman terang di Figma sudah memakai variable semantik `Light/*` dan
  `brand-*` dari collection Shadcn Theme; `Dark/*` sudah terdefinisi tetapi
  belum dipakai karena belum ada halaman dark di Figma.
- Token primary di Figma dan kode sekarang sama-sama bernilai `#1F3AC2`
  (brand-700), dan tombol memakai token/variable `primary`
  (`bg-primary` / `Light/primary`), bukan lagi `brand-700` khusus tombol.

## Belum dilakukan

### A. Halaman Figma yang belum dibangun
- [ ] Page `syarat` (`/syarat`) — masih kosong.
- [ ] Page `privasi` (`/privasi`) — masih kosong.
- [ ] Halaman dark mode di Figma — variable `Dark/*` belum terpakai.
- [ ] Frame mobile landing page (yang ada baru desktop + catatan animasi).
- [ ] Redesign landing page di Figma belum diterapkan ke kode; animasi GSAP
      baru sebatas spesifikasi di frame `landing-page-catatan-animasi`,
      belum diimplementasikan (GSAP belum diinstal).

### B. Typography (capaian terendah: 285/892)
- [ ] Terapkan text style ke teks page lama yang masih manual, terutama yang
      line-height-nya AUTO/kustom (±208 kandidat pada analisis awal).
- [ ] Tangani ukuran pecahan/non-skala (±154 kandidat: 11/13/15/22/34/56px,
      dll.) — putuskan per kasus: snap ke skala Tailwind atau dokumentasikan
      sebagai pengecualian (mis. ukuran kata wordcloud yang data-driven).
- [ ] Tangani teks ber-letter-spacing khusus (±14) — buat varian style
      bertracking atau dokumentasikan sebagai pengecualian.
- [ ] Tangani bobot yang belum punya style (ExtraBold/italic/mono) bila
      terinventarisasi.
- Setiap batch per page wajib checkpoint + screenshot sebelum/sesudah.

### C. Binding warna tersisa (242 nilai)
- [ ] Inventarisasi paint yang belum terikat: alpha/gradient, warna di
      definisi Assets/Icons, ilustrasi dan warna data.
- [ ] Ikat warna solid berulang yang belum ada variable-nya; buat variable
      baru bila dipakai berulang.
- [ ] Migrasi internal Icons (stroke/fill sumber ikon) dan node di dalam
      instance yang selama ini dilewati agar tidak membuat override.
- [ ] Putuskan perlakuan warna efek/shadow (tidak bisa diikat sebagai fill)
      dan warna alpha (footer, tint badge) — ikat dengan alpha bila variable
      mendukung, atau dokumentasikan sebagai pengecualian.
- [ ] Pertahankan pengecualian kontras yang sudah ada: teks `neutral-600`
      di atas tinted background dan teks merah modal Pengaturan (`red-700`)
      jangan dikembalikan ke muted-foreground/destructive.

### D. Bersih-bersih styles & variables (447 problems, 61 style, 505 variable)
- [ ] Klasifikasikan problems: unused, duplicate, referensi library yang
      sengaja dipertahankan (palet Tailwind, variable string), dan variable
      `Dark/*` yang memang belum dipakai (jangan dihapus).
- [ ] Hapus hanya yang terbukti tidak dipakai di mana pun dan bukan referensi
      library; rename token non-kebab-case (mis. `blur/DEFAULT`,
      `border-radius/DEFAULT`, `Font/Family/Sans`) setelah memeriksa tidak
      ada binding yang rusak.
- [ ] Putuskan nasib 16 komponen unused dari audit (pertahankan sebagai
      library atau hapus).

### E. Naming, ikon, dan struktur
- [ ] Rename 95 layer bernama default (`Vector`, `Line`, `Group`) berdasarkan
      perannya, per page dengan checkpoint.
- [ ] Buat komponen ikon yang belum ada padanannya di Assets: glyph nav
      Analytics `bar-chart-2` serta ikon ekspor Analytics
      (muat ulang/download/file) — saat ini masih vektor lepas.
- [ ] Putuskan status `tabler-icon-clipboard` dan `tabler-icon-x` yang masih
      0 instance (pertahankan sebagai library atau hapus).
- [ ] Hapus node hidden: dashboard ±52 dan session 7 rectangle mode-badge
      lama, setelah dipastikan bukan referensi instance/komponen.

### F. Kontras yang tersisa (25 teks pada audit terakhir: 824/849 lulus)
- [ ] Dokumentasikan pengecualian tombol state disabled
      (Publish/Tutup sesi) — dikecualikan dari WCAG, tidak diubah warnanya.
- [ ] Triage artefak audit pada definisi komponen Assets (background
      transparan/tumpang-tindih) — jangan warnai ulang hanya karena audit;
      buktikan rasio terhadap background aslinya.
- [ ] Putuskan perlakuan bar chart di bawah 3:1 (amber-500, brand-300,
      emerald-500): gelapkan shade bila diperlakukan sebagai elemen
      informatif, atau dokumentasikan sebagai dekoratif/redundan karena
      nilai persen selalu tertulis di sampingnya.
- [ ] Setelah perubahan primary ke `#1F3AC2`, verifikasi visual mode dark
      di web (accent primary di atas background gelap) dan sesuaikan
      `Dark/primary` bila terbukti terlalu gelap untuk teks kecil.

### G. Deviasi rounded lama di kode
- [ ] Selaraskan bertahap sesuai standar per peran di `DESIGN.md`:
      AccessForm (kartu `rounded-2xl`, input `rounded-xl`), SettingsModal
      (section `rounded-2xl`, tombol `rounded-xl`), LegalPlaceholder
      (`rounded-3xl`, CTA `rounded-xl`), ThemeToggle (`rounded-xl`),
      banner error QuizView (`rounded-2xl`), default Card shadcn
      (`rounded-2xl`, override per pemakaian), dan toast shadcn internal.

### H. Implementasi & verifikasi lintas platform
- [ ] Terapkan redesign landing page dari Figma ke kode (setelah disetujui),
      termasuk animasi GSAP minimal sesuai catatan animasi, dengan
      `prefers-reduced-motion` tetap dihormati.
- [ ] Konfigurasikan Code Connect/pemetaan variable Figma → token kode agar
      ekspor Figma-ke-kode memakai token (mis. `Light/primary` → `bg-primary`),
      bukan hex mentah.
- [ ] Uji visual web sebenarnya setelah perubahan token/kelas warna sesi ini
      (sebelumnya hanya TypeScript/ESLint/audit Figma yang terverifikasi):
      mode terang dan gelap, terutama tombol, nav aktif, dan focus ring.

## Urutan yang disarankan

1. Typography page lama (batch per page, risiko visual tertinggi, kerjakan
   dengan checkpoint + screenshot).
2. Warna tersisa + ikon/Assets internal (binding-only, tanpa perubahan visual
   bila nilai variable sama persis dengan warna lama).
3. Bersih-bersih styles/variables dan naming (setelah pemakaian final diketahui
   dari tahap 1–2 agar tidak ada yang terhapus padahal masih dipakai).
4. Ikon yang belum ada komponennya, node hidden, dan pembangunan page
   `syarat`–`privasi`.
5. Implementasi landing page ke kode + GSAP, dan halaman dark di Figma.

## Perubahan sesi ini yang menunggu commit/push

Working tree memuat perubahan yang belum di-commit, antara lain:
`frontend/DESIGN.md`, `frontend/app/globals.css` (nilai `--primary` dan
`--sidebar-primary`), `frontend/components/ui/button.tsx`,
`frontend/app/(workspace)/layout.tsx`, `frontend/app/page.tsx`,
`frontend/components/AccessForm.tsx`, `frontend/components/QuizView.tsx`,
`frontend/components/QuizHeader.tsx`, `frontend/components/QuizOption.tsx`,
`frontend/components/LegalPlaceholder.tsx`,
`frontend/app/(workspace)/dashboard/createsessions/page.tsx`, dan
`frontend/app/(workspace)/dashboard/session/[id]/poll/[pollId]/qa/page.tsx`.
Ada juga modifikasi `frontend/public/Qurio-Cropped.svg` yang bukan berasal
dari sesi ini — periksa diff-nya sebelum ikut di-commit.
Perubahan Figma sesi ini (binding variable, kontras, token Shadcn Theme,
tombol primary) tersimpan di file Figma "Qurio App" dan tidak ikut git.
