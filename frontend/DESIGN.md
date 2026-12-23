# Design System Qurio

Dokumen ini adalah referensi design bersama untuk **frontend** (`frontend/`) dan
**Figma** (file `Qurio App`). Baca dokumen ini sebelum mengubah UI di salah satu sisi,
dan perbarui dokumen ini bila ada token/komponen/standar baru.

Urutan sumber kebenaran bila ada konflik:

1. Nilai aktual di `app/globals.css` dan komponen di `components/ui/` (untuk web).
2. Dokumen ini.
3. Variable, style, dan komponen di Figma (collection `Tailwind Colors`,
   `Tailwind CSS Classes`, `Qurio Typography`, `Apps`, `Shadcn Theme`;
   komponen di page `Assets` dan `Icons`).

Catatan: nilai px dari utility Tailwind di app **tidak sama** dengan nilai variable
Figma ber-nama sama, karena `--radius` di-override (lihat bagian Rounded).

## Warna

### Brand

Warna brand diambil dari logo Qurio (`#335EFF`), didefinisikan sebagai `--color-brand-*`
dan juga `--primary` / `--purple`:

| Token | Nilai |
|---|---|
| brand-50 s.d. brand-950 | `#EFF3FF`, `#DCE5FF`, `#B9CAFF`, `#8AA7FF`, `#5D83FF`, **`#335EFF`** (500, utama), `#2548E8`, `#1F3AC2`, `#20359A`, `#202F78`, `#151D49` |
| brand-purple | sama dengan brand-500 |
| brand-green (aksen landing) | `#0EA5E9`, gelap `#0369A1`, muda `#EAF6FF`, border `#BAE6FD` |

Di Figma belum ada variable dengan nilai persis `#335EFF` — warna primary di frame
Figma masih hard-coded. Ini tercatat sebagai hutang (lihat "Belum selesai").

### Semantic tokens (shadcn)

Terdaftar di `:root` (light) dan `[data-theme="dark"]` (dark) pada `app/globals.css`,
diekspos ke Tailwind lewat `@theme inline`. Nilai light utama:

| Token | Nilai light | Token | Nilai light |
|---|---|---|---|
| `--background` | `oklch(1 0 0)` (putih) | `--foreground` | `oklch(0.145 0 0)` (±`#262626`) |
| `--card` / `--popover` | putih | `--card-foreground` / `--popover-foreground` | sama dengan foreground |
| `--primary` | `var(--color-brand-700)` (`#1F3AC2`) | `--primary-foreground` | putih |
| `--muted` | `oklch(0.97 0 0)` (±`#F5F5F5`) | `--muted-foreground` | `oklch(0.556 0 0)` (±`#737373`) |
| `--border` / `--input` | `oklch(0.922 0 0)` (±`#E5E5E5`) | `--ring` | `oklch(0.708 0 0)` |
| `--destructive` | `oklch(0.577 0.245 27.325)` (±`#E7000B`) | `--accent` | `oklch(0.97 0 0)` |
| `--secondary` | `oklch(0.967 0.001 286.375)` | `--audience-section` | `#F2F5FF` |

Dark mode mengganti nilai di atas lewat `[data-theme="dark"]`
(background `oklch(0.145 0 0)`, card `oklch(0.205 0 0)`, border `white/10%`, dst.) —
jangan hard-code warna dark di komponen; pakai token yang sama.

Token custom lain di `@theme`: `--color-ink #172033`, `--color-slate #53627A`,
`--color-line #E4E9F2`, palet wordcloud `--wordcloud-1..6`
(`#0F172A`, `#0F766E`, `#7C3AED`, `#EA580C`, `#BE185D`, `#1D4ED8`).

### Variable warna di Figma

Collection `Shadcn Theme` (mode tunggal) berisi token semantik sebagai pasangan
variable `Light/*` dan `Dark/*` — nilainya sesuai token di `globals.css`
(oklch dikonversi ke sRGB), termasuk palet `brand-*` dan `wordcloud-*`.
Variable `Dark/*` sudah terdefinisi tapi belum dipakai karena belum ada halaman
dark di Figma; halaman terang memakai `Light/*`.

Collection `Tailwind Colors` berisi palet Tailwind standar per nama
(`slate-50..950`, `gray-*`, `zinc-*`, `neutral-*`, `stone-*`, `red-*`, `orange-*`,
`amber-*`, `yellow-*`, `lime-*`, `green-*`, `emerald-*`, `teal-*`, `cyan-*`, `sky-*`,
`blue-*`, `indigo-*`, `violet-*`, `purple-*`, `fuchsia-*`, `pink-*`, `rose-*`) —
dipakai untuk warna palet langsung (mis. `neutral-600` pada teks yang digelapkan
demi kontras, warna chart/data, dan warna ikon).

Pemetaan variable Figma → token/kelas kode (jangan menyalin hex mentah dari
Figma ke kode — yang dipindahkan adalah identitas tokennya):

| Variable Figma (Light) | Token/kelas kode |
|---|---|
| `Light/background`, `Light/card`, `Light/popover` | `bg-background`, `bg-card`, `bg-popover` |
| `Light/foreground` | `text-foreground` |
| `Light/muted-foreground` | `text-muted-foreground` |
| `Light/border`, `Light/input` | `border-border`, `border-input` |
| `Light/primary` | `bg-primary`, `text-primary`, `border-primary` (aksen + tombol utama; nilai token primary `#1F3AC2`) |
| `Light/sidebar`, `Light/sidebar-primary`, dst. | token `sidebar-*` |
| `Light/wordcloud-1..6` | `var(--wordcloud-*)` |
| `brand-500` s.d. `brand-700`, `brand-950` | `bg-brand-500` … `bg-brand-700`, `bg-brand-950` |

Catatan: binding halaman terang sudah dimigrasi ke variable semantik `Light/*`
dan `brand-*` pada 23 Des 2026 (1.450 binding diganti; nilai oklch asli yang
sedikit berbeda dari pendekatan hex lama diterima). Pengecualian yang sengaja
tetap memakai variable palet: teks yang digelapkan ke `neutral-600` demi kontras
di atas tinted background, teks `red-700` di modal Pengaturan, serta warna
data/chart.

### Menerapkan design Figma ke kode tanpa hex mentah

- Jangan menyalin hex mentah dari inspector Figma sebagai nilai baru di kode.
  Identifikasi variable/token yang terikat pada node (mis. `Light/primary`,
  `brand-700`, `neutral-600`), lalu terjemahkan melalui tabel pemetaan di atas
  ke token/kelas kode yang dipakai komponen yang sama.
- Nilai literal hex/oklch hanya hidup di definisi token `globals.css`
  (palet di `@theme` dan token semantik di `:root`/`[data-theme]`). Token
  semantik yang nilainya sama dengan satu step palet didefinisikan sebagai
  alias ke variable paletnya — contoh: `--primary: var(--color-brand-700)`,
  `--sidebar-primary` light `var(--color-brand-700)` dan dark
  `var(--color-brand-600)` — supaya mengubah palet cukup di satu tempat dan
  tidak ada duplikasi hex.
- Jika node di Figma masih hard-coded hex, ikat dulu ke variable yang benar
  (atau dokumentasikan pengecualiannya) sebelum menulis kode; jangan jadikan
  hex dari inspector sebagai sumber nilai di kode.
- Perbedaan representasi oklch (kode) vs sRGB/hex (Figma) adalah token yang
  sama dalam format berbeda: samakan identitas tokennya, bukan angka
  literalnya.

## Tipografi

- Font sans: **Inter** (`--font-sans` via `next/font/google` di `app/layout.tsx`),
  mono: **Geist Mono**. Heading memakai sans yang sama.
- Skala ukuran mengikuti Tailwind: `text-xs` 12, `text-sm` 14, `text-base` 16,
  `text-lg` 18, `text-xl` 20, `text-2xl` 24, `text-3xl` 30, dst.
- Weight yang dipakai: 400 (regular), 500 (medium), 600 (semibold), 700 (bold),
  800 (extrabold, logo/CTA), 900 (black, judul halaman quiz & huruf opsi).
- Tracking khas: judul `tracking-tight` (-0,025em), eyebrow/label uppercase
  `tracking-widest` (0,1em), logo `letter-spacing: -0.04em` pada 23px/800.
- Variable Figma `Qurio Typography`: `Font/Family/Sans` & `Heading` = Inter,
  `Mono` = Geist Mono; token logo (23px/800/-0,92), `Font/Size/Button Primary` 16,
  `Button Small` 14 (line-height 20), `Pill Badge` 14/700/20.

Text style Figma yang tersedia: `Regular/*`, `Medium/*`, `Bold/*` untuk
sm-base-lg-xl-2xl-3xl-4xl-5xl-6xl-7xl-8xl-9xl (line-height auto).
**Jangan pakai `Semibold/*`**: isinya saat ini Inter Regular 12px untuk semua ukuran
(salah label, tercatat sebagai hutang). Cakupan pemakaian text style masih rendah
(2 dari 393 teks) — teks baru di kode cukup mengikuti utility Tailwind di atas;
di Figma terapkan text style bila ada yang match persis.

## Spacing & Layout

- Basis spacing Tailwind: **4px** (`--spacing`). Nilai yang lazim: gap/padding
  2 (8px), 3 (12px), 4 (16px), 6 (24px), 8 (32px), 10 (40px).
- Halaman workspace (guru): frame Figma 1440×980, sidebar ±260px tetap di kiri,
  `main-content` mengisi sisa dengan padding 32px; konten halaman dibatasi
  `max-w-[1180px]` (createsessions, dashboard). Halaman `create-poll` dibatasi
  `max-w-[800px]`.
- Halaman peserta (`/play/[id]`): konten `max-w-2xl` (672px) di tengah,
  padding halaman `p-4` di mobile dan `md:p-8` di desktop, tanpa sidebar.
- Breakpoint standar: `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536.
- Variable angka Figma ada di collection `Tailwind CSS Classes`, tetapi baru
  sedikit yang terikat ke layer (4 dari 1.499 nilai tercatat) — binding angka
  bersifat menyusul; jangan mengikat spacing ke variable radius walau nilainya sama.

## Rounded (standar)

Standar ditetapkan **per peran elemen**, memakai skala radius proyek
(`--radius: 0.875rem` = 14px; `sm` 8,4px, `md` 11,2px, `lg` 14px, `xl` 19,6px,
`2xl` 25,2px, `3xl` 30,8px). Variable `border-radius/*` di Figma memakai nilai
Tailwind bawaan (DEFAULT 4, md 6, lg 8, xl 12, 2xl 16, 3xl 24) sehingga **nama yang
sama ≠ px yang sama** — petakan berdasarkan peran dan px target di tabel ini:

| Peran | Class (kode) | Nilai app | Nilai di Figma |
|---|---|---|---|
| Kartu, panel, modal, dialog | `rounded-xl` | ±20px | 20 |
| Kontrol: button, input, textarea, select | `rounded-md` | ±11px | 11–12 |
| Target sentuh besar khusus (opsi quiz, tombol hero) | `rounded-lg` | 14px | 14 |
| Item menu/list kecil | `rounded-sm` | ±8px | 8 |
| Pill, badge, avatar, dot | `rounded-full` | penuh | 999 |

Aturan:

- `rounded-2xl` dan `rounded-3xl` tidak dipakai untuk elemen baru, kecuali
  pengecualian yang dicatat di sini.
- Card shadcn default-nya `rounded-2xl` — override ke `rounded-xl` bila dipakai
  sebagai kartu halaman (preseden: `createsessions` memakai `rounded-[20px]`).
- Deviasi yang sudah ada dan menyusul diselaraskan bertahap (belum dikerjakan
  dalam task penetapan standar ini): AccessForm (kartu `2xl`, input `xl`),
  SettingsModal (section `2xl`, tombol `xl`), LegalPlaceholder (`3xl`, CTA `xl`),
  ThemeToggle (`xl`), banner error di `QuizView` (`2xl`), toast shadcn (`2xl`, internal).

## Shadow & Border

- Border default: 1px `border-border` (`#E5E5E5`); input memakai `border-input`
  (nilai sama di light). Kontrol yang ditegaskan (opsi quiz terpilih, textarea
  jawaban) memakai `border-2`.
- Shadow token: `--shadow-card` = `0 8px 28px rgb(27 48 91 / 7%)`,
  `--shadow-float` = `0 16px 40px rgb(27 48 91 / 12%)`.
  Shadow bawaan shadcn (`shadow-sm/xs/md/lg/xl`) untuk button, card kecil,
  menu, dialog, toast. Kartu soal quiz memakai
  `shadow-[0_8px_30px_rgb(0,0,0,0.06)]` (persis seperti di Figma).
- Dialog/menu/portals memakai `ring-1 ring-foreground/10` (bukan border) dari shadcn.

## Motion

- Transisi standar: `transition-all`/`transition-colors` 150–200ms pada button,
  input, opsi quiz (`active:scale-[0.98]` pada submit quiz).
- Animasi masuk dialog/menu/toast dari `tw-animate-css`
  (`data-open:animate-in fade/zoom`, `data-closed:animate-out`).
- `animate-pulse` untuk dot LIVE dan skeleton.
- Animasi marquee landing: `qurio-marquee-scroll` 42s (28s di mobile) +
  mask gradasi di tepi. Class `.btn-primary` mengangkat tombol (`hover:-translate-y-0.5`)
  — hanya untuk CTA landing.
- `@media (prefers-reduced-motion: reduce)` menonaktifkan animasi (di `globals.css`).
- Di Figma belum ada motion style yang dipakai; status animasi cukup dicatat di sini.

## Ikon

- Kode: **Tabler Icons** (`@tabler/icons-react`), ukuran lazim 16px inline,
  20px pada opsi, 24px default, 28–32px pada notice.
- Figma: page `Icons` berisi 27 komponen `tabler-icon-*` (24×24). Pakai sebagai
  **instance**, jangan menggambar ulang. Override stroke/fill instance ke warna
  token yang sedang dipakai (muted `#737373`, primary `#335EFF`, dst.).
- Daftar komponen Figma: lama — `circle-plus`, `chart-bar`, `messages`, `users`,
  `share`, `settings`, `copy`, `clipboard`, `dots-vertical`, `search`, `x`;
  baru — `circle-x`, `user`, `sun`, `logout`, `trash`, `chevron-down`, `plus`,
  `arrow-left`, `circle-check`, `circle-check-filled`, `school`, `clock`,
  `layout-grid`, `list`, `player-play`, `player-stop`.
  `clipboard` dan `x` sudah ada komponennya tetapi belum terpakai di mana pun.
- Belum ada komponen padanan (masih vektor lepas di internal Assets):
  ikon nav Analytics `bar-chart-2` (berbeda bentuk dari `chart-bar`),
  ikon tombol ekspor Analytics (muat ulang/download/file), ikon bulan terpisah
  untuk frame `sun-moon` di modal (sekarang memakai `tabler-icon-sun`),
  ikon empty state Analytics `trending-up` & `mood-empty` (vektor Tabler di
  dalam varian `Analytics` `State=Empty`; ikon `users` memakai instance
  `tabler-icon-users`).

## Komponen

### Library kode (shadcn, `components/ui/`)

`alert`, `alert-dialog`, `badge`, `button`, `card`, `chart`, `context-menu`,
`dialog`, `dropdown-menu`, `input`, `input-group`, `label`, `select`, `separator`,
`skeleton`, `table`, `tabs`, `textarea`, `toast`.

### Komponen custom kode (`components/`)

`AccessForm`, `QuizView` (+ `QuizHeader`, `QuizNotice`, `QuizOption`),
`SettingsModal`, `ThemeToggle`/`ThemeProvider`, `LegalPlaceholder`, `CopyButton`.
Sidebar workspace diimplementasikan di `app/(workspace)/layout.tsx`.

### Komponen Figma (page `Assets`)

`sidebar` (set), `nav-menu` (set), `create-new-quiz`, `Badge / Quiz / Outline`,
`Badge / Interaktif / Outline`, `Analytics` (set; varian `Analytics Tabs` ×
`State=Default|Empty`), `Analytics / Tab` (set),
`Activate session button` / `End session button` (set), `quiz-header`,
`Qurio-Cropped 1` (logo), ditambah 27 ikon di page `Icons`.

### Aturan pemakaian

- Pakai komponen library dulu: shadcn di kode, instance komponen di Figma.
  Jangan membuat elemen mentah bila komponennya sudah ada — termasuk textarea
  (pakai `Textarea` shadcn) dan tombol (pakai `Button` shadcn) — kecuali varian
  khusus yang dicatat di dokumen ini.
- Ekstrak komponen bila dipakai ulang di ≥2 tempat/state (preseden: `QuizHeader`,
  `QuizNotice`, `QuizOption`; `quiz-header` di Figma).
- Bila membuat komponen baru di Figma, daftarkan di page `Assets`/`Icons` dan
  di dokumen ini; bila membuat komponen kode baru, pakai folder `components/`.

## Mapping halaman: route ↔ page Figma

| Route aplikasi | Page Figma | Status |
|---|---|---|
| `/` | `landing page` | terisi (`landing-page` redesign, `landing-page-catatan-animasi` — belum diterapkan ke kode) |
| `/login` | `login` | terisi |
| `/register` | `register` | terisi |
| `/syarat` | `syarat` | page kosong (baru dibuat) |
| `/privasi` | `privasi` | page kosong (baru dibuat) |
| `/dashboard` | `dashboard` | terisi (+ modal Pengaturan desktop/mobile) |
| `/dashboard/createsessions` | `createsessions` | terisi (`createsessions` default quiz, `createsessions-opsi-quiz`, `createsessions-interaktif` wordcloud, `createsessions-interaktif-polling`, `createsessions-interaktif-qa`) |
| `/dashboard/session/[id]` | `session/[id]` | terisi |
| `/dashboard/session/[id]/create-poll` | `session/[id]/create-poll` | terisi (`create-poll` default Wordcloud, `create-poll-polling`, `create-poll-quiz`, `create-poll-error`) |
| `/dashboard/session/[id]/poll/[pollId]/wordcloud` | `session/[id]/wordcloud` | terisi (`wordcloud`, `wordcloud-kosong`) |
| `/dashboard/session/[id]/poll/[pollId]/qa` | `session/[id]/qa` | terisi (`qa`, `qa-kosong`) |
| `/play/[id]` | `quiz` | terisi (QuizView: menjawab, menunggu, terkirim, berakhir, dialog keluar, QA) |
| `/sessions` | `session` | terisi |
| `/analytics`, `/analytics/quiz`, `/analytics/interactive` | `analitik` | frame `analytics/quiz` & `analytics/interaktif` (State=Default) serta `analytics/quiz-kosong` & `analytics/interaktif-kosong` (State=Empty, mengikuti empty state web) |
| (error page) | `404` | terisi |

Page Figma non-route: `Assets` (komponen), `Icons` (ikon + catatan ikon),
`Catatan` (catatan task design system yang belum selesai), checkpoints bridge.

## Konvensi penamaan

- Figma: nama page mengikuti route (lowercase, cermin folder route);
  layer memakai kebab-case (`search-field`, `sessions-table`, `option-a`);
  nama komponen lama di Assets dipertahankan apa adanya (campur
  `sidebar`/`nav-menu` dan `Badge / Quiz / Outline`) — komponen baru mengikuti
  pola terdekat di grupnya.
- Kode: folder route lowercase; file komponen `PascalCase.tsx`;
  komponen shadcn memakai nama slot `data-slot` bawaan library.

## Aksesibilitas

- Fokus terlihat global: `:focus-visible` outline `2px solid var(--primary)`
  offset 3px (`globals.css`), ditambah ring dari komponen shadcn.
- Kontras sudah diperbaiki per kasus pada 23 Des 2026 (Figma + kelas warna kode
  yang sama): audit menunjukkan 820/849 teks lulus WCAG AA. Sisa 29 temuan adalah
  teks tombol state disabled (Publish/Tutup sesi, dikecualikan WCAG) dan artefak
  audit pada definisi komponen di Assets (background transparan/tumpang-tindih,
  misalnya teks nav `slate-500` dan label badge yang terhadap tint aslinya lulus).

## Belum selesai (hutang design system)

Detail dan angka terkini ada di page `Catatan` file Figma. Ringkasnya:

- Text style: 285 dari 892 teks memakai text style (audit 23 Des 2026); definisi
  `Regular/Medium/Semibold/Bold/Black` sudah disamakan ke skala Tailwind web
  (termasuk perbaikan `Semibold/*` dan penambahan `xs`/`Black`). Sisanya manual
  terutama di page lama yang line-height-nya AUTO/kustom.
- Variable angka: 2.928 dari 3.890 nilai terikat variable (audit 23 Des 2026),
  termasuk collection baru `Qurio Numbers` (`spacing/*`, `radius/*`).
- Warna: 1.666 dari 1.908 nilai terikat variable (audit 23 Des 2026); halaman
  terang sudah memakai variable semantik `Light/*` dan `brand-*` dari collection
  Shadcn Theme, sedangkan `Dark/*` baru terdefinisi (belum ada halaman dark).
- Styles: 362 problems pada 61 style & 411 variable (unused/duplicate, nama token
  belum konsisten kebab-case seperti `blur/DEFAULT`, `Font/Family/Sans`).
- Naming: 95 layer masih bernama default (`Vector`, `Line`, `Group`).
- Komponen ikon yang belum ada padanannya: lihat bagian Ikon.
- Struktur: hapus node hidden (dashboard ±52, session 7), page `syarat` dan
  `privasi` belum dibangun.

## Memperbarui dokumen ini

- Ubah token di `globals.css` → perbarui tabel warna di sini.
- Tambah/hapus komponen library → perbarui inventaris komponen.
- Ubah standar (mis. rounded) → ubah tabelnya di sini dulu, baru terapkan
  bertahap ke kode dan Figma, dan catat deviasinya di bagian terkait.
- Task design-system yang baru selesai/belum selesai → perbarui bagian
  “Belum selesai” dan page `Catatan` di Figma.
