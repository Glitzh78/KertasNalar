# Spesifikasi Teknis KertasNalar

## 1. Pendahuluan

### 1.1 Latar Belakang

KertasNalar adalah aplikasi desktop untuk membuat soal latihan dan ujian berbasis komputer. Aplikasi ini membantu guru, tutor, dan pendidik dalam membuat berbagai jenis soal untuk jenjang pendidikan SD, SMP, dan SMA (kelas 1-12).

### 1.2 Tujuan Proyek

- Menyediakan aplikasi desktop yang ringan dan cepat
- Mendukung berbagai format ujian (UTS, UAS, UH, PAS, PTS, ANBK)
- Menyediakan bank soal untuk penggunaan ulang
- Export soal ke format PDF
- Interface yang intuitif dan mudah digunakan

### 1.3 Tech Stack

| Komponen      | Teknologi               |
| ------------- | ----------------------- |
| Desktop Shell | Tauri 2.x               |
| Frontend      | Vue 3 + Composition API |
| CSS           | TailwindCSS + DaisyUI   |
| Database      | SQLite                  |
| Build Tool    | Vite                    |

---

## 2. Arsitektur Sistem

### 2.1 Diagram Arsitektur

```
┌─────────────────────────────────────────────┐
│           Client Layer (WebView)            │
│  ┌─────────┐  ┌──────────┐  ┌─────────────┐ │
│  │   UI    │  │  Store   │  │ Tauri API   │ │
│  └─────────┘  └──────────┘  └─────────────┘ │
└────────────────────┬────────────────────────┘
                     │
┌────────────────────┴────────────────────────┐
│           Tauri Rust Backend               │
│  ┌──────────┐  ┌────────┐  ┌─────────────┐  │
│  │ Commands │  │  DB    │  │ File System │  │
│  └──────────┘  └────────┘  └─────────────┘  │
└─────────────────────────────────────────────┘
```

### 2.2 Struktur Folder

```
Proyek_Tauri/
├── src/                    # Frontend Vue 3
│   ├── main.js
│   ├── App.vue
│   ├── router/
│   ├── views/
│   ├── services/
│   └── styles/
├── src-tauri/              # Rust Backend
│   ├── src/
│   │   ├── main.rs
│   │   ├── db.rs
│   │   └── commands/
│   └── tauri.conf.json
├── package.json
├── vite.config.js
├── tailwind.config.js
└── SPEC.md
```

---

## 3. Spesifikasi Database

### 3.1 Schema

**exams**
| Kolom | Tipe | Constraints |
|-------|------|-------------|
| id | INTEGER | PRIMARY KEY |
| title | TEXT | NOT NULL |
| exam_type | TEXT | NOT NULL |
| description | TEXT | |
| time_limit | INTEGER | DEFAULT 0 |
| status | TEXT | DEFAULT 'draft' |
| created_at | DATETIME | |
| updated_at | DATETIME | |

**questions**
| Kolom | Tipe | Constraints |
|-------|------|-------------|
| id | INTEGER | PRIMARY KEY |
| exam_id | INTEGER | FOREIGN KEY |
| category_id | INTEGER | FOREIGN KEY |
| content | TEXT | NOT NULL |
| question_type | TEXT | |
| points | INTEGER | DEFAULT 1 |
| order_num | INTEGER | |
| explanation | TEXT | |

**question_options**
| Kolom | Tipe | Constraints |
|-------|------|-------------|
| id | INTEGER | PRIMARY KEY |
| question_id | INTEGER | FOREIGN KEY |
| option_label | TEXT | |
| content | TEXT | |
| is_correct | INTEGER | |

**categories**
| Kolom | Tipe | Constraints |
|-------|------|-------------|
| id | INTEGER | PRIMARY KEY |
| name | TEXT | NOT NULL |
| description | TEXT | |

### 3.2 Jenis Ujian

| Kode   | Nama                               |
| ------ | ---------------------------------- |
| UTS    | Ujian Tengah Semester              |
| UAS    | Ujian Akhir Semester               |
| UH     | Ujian Harian                       |
| PAS    | Penilaian Akhir Semester           |
| PTS    | Penilaian Tengah Semester          |
| ANBK   | Asesmen Nasional Berbasis Komputer |
| CUSTOM | Custom                             |

### 3.3 Jenis Soa

| Kode            | Nama          |
| --------------- | ------------- |
| multiple_choice | Pilihan Ganda |
| essay           | Essay         |
| fill_blank      | Isian Singkat |
| true_false      | Benar/Salah   |

---

## 4. Spesifikasi API

### 4.1 Exam Commands

- `create_exam` - Buat ujian baru
- `get_all_exams` - Ambil semua ujian
- `get_exam_by_id` - Ambil detail ujian
- `update_exam` - Update ujian
- `delete_exam` - Hapus ujian
- `publish_exam` - Publish ujian

### 4.2 Question Commands

- `create_question` - Buat soal
- `get_questions_by_exam` - Ambil soal per ujian
- `update_question` - Update soal
- `delete_question` - Hapus soal

### 4.3 Category Commands

- `create_category` - Buat kategori
- `get_all_categories` - Ambil semua kategori
- `update_category` - Update kategori
- `delete_category` - Hapus kategori

### 4.4 Export Commands

- `export_to_pdf` - Export ke PDF

---

## 5. Spesifikasi UI/UX

### 5.1 Halaman

1. **Dashboard** - Overview statistik dan aktivitas recent
2. **Daftar Ujian** - List semua ujian dengan filter dan search
3. **Editor Ujian** - Buat/edit ujian dan soal
4. **Bank Soa** - Koleksi soal yang dapat digunakan ulang
5. **Pengaturan** - Konfigurasi aplikasi

### 5.2 Komponen UI

- Navbar - Navigasi utama
- Sidebar - Menu navigasi
- Card - Info display
- Table - Data list
- Modal - Dialog form
- Toast - Notifikasi
- Form - Input data

---

## 6. Fitur Utama

### 6.1 Manajemen Ujian

- Buat/edit/delete ujian
- Tentukan tipe ujian (UTS, UAS, dll)
- Atur time limit
- Terapkan ke kelas tertentu
- Status draft/published

### 6.2 Manajemen Soa

- Buat/edit/delete soal
- Multiple choice dengan opsi A,B,C,D
- Essay dengan jawaban teks
- Isian singkat
- Benar/Salah
- Atur poin per soal
- Urutkan soal
- Tambah penjelasan jawaban

### 6.3 Bank Soa

- Simpan soal tanpa ujian
- Kategori/subkategori
- Search dan filter
- Import soal ke ujian

### 6.4 Export

- Export ke PDF
- Format rapih siap cetak

---

## 7. Acceptance Criteria

- [ ] Aplikasi dapat membuat ujian baru
- [ ] Aplikasi dapat menambah soal ke ujian
- [ ] Aplikasi mendukung semua jenis soal
- [ ] Aplikasi dapat simpan ke bank soal
- [ ] Aplikasi dapat export ke PDF
- [ ] Data tersimpan di SQLite
- [ ] Interface responsif dan intuitif
- [ ] Build berhasil menjadi .exe
