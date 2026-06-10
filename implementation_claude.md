# 📋 Dokumentasi Debugging & Pengembangan Aplikasi Manajemen Kepegawaian

**Tanggal Dokumentasi:** 2026-05-18  
**Status Proyek:** Development & Debugging  
**Teknologi Stack:** [Perlu dikonfirmasi: Frontend, Backend, Database]

---

## 📑 Daftar Isi
1. [Ringkasan Aplikasi](#ringkasan-aplikasi)
2. [Struktur Role dan Akses](#struktur-role-dan-akses)
3. [Daftar Error Kritis](#daftar-error-kritis)
4. [Error Bagian Karyawan](#error-bagian-karyawan)
5. [Error Bagian HR](#error-bagian-hr)
6. [Error Teknis Utama](#error-teknis-utama)
7. [Panduan Debugging Sistematis](#panduan-debugging-sistematis)
8. [Checklist Testing & Deployment](#checklist-testing--deployment)

---

## 🎯 Ringkasan Aplikasi

### Deskripsi Umum
Aplikasi manajemen kepegawaian terintegrasi untuk mengelola:
- Absensi karyawan (check-in/check-out)
- Pengajuan izin dan cuti
- Proses penggajian dan slip gaji
- Profil dan data karyawan

### Tujuan Fitur
- **Karyawan:** Kelola absensi, ajukan izin/cuti, pantau penggajian, kelola profil
- **HR:** Pantau absensi, approve izin/cuti, kelola penggajian, generate laporan

---

## 🔐 Struktur Role dan Akses

### Role 1: Karyawan
#### Menu Navigasi yang Harus Ditampilkan
```
Navbar Karyawan
├── Beranda (Dashboard)
├── Absensi
├── Profil
└── Penggajian
```

#### Fitur yang Tersedia
| Fitur | Status | Endpoint | Method | Notes |
|-------|--------|----------|--------|-------|
| Melakukan Absensi (Check-in/Check-out) | ✅ Working | `/api/absensi/checkin`, `/api/absensi/checkout` | POST | Catat waktu dan lokasi |
| Mengajukan Izin | ⚠️ [Perlu Verifikasi] | `/api/izin/create`, `/api/izin/submit` | POST | Status awal: Pending |
| Mengajukan Cuti | ❌ ERROR | `/api/cuti/create`, `/api/cuti/submit` | POST | **TIDAK BISA DISUBMIT** |
| Melihat Status Pengajuan Izin | ⚠️ [Perlu Verifikasi] | `/api/izins` | GET | Sesuaikan payload/format dari backend |
| Melihat Status Pengajuan Cuti | ⚠️ [Perlu Verifikasi] | `/api/cutis` | GET | Sesuaikan payload/format dari backend |

| Melihat Informasi Penggajian | ⚠️ [Perlu Verifikasi] | `/api/penggajian/info`, `/api/penggajian/slip` | GET | Slip gaji & status pembayaran |
| Melihat Profil | ✅ [Asumsikan Working] | `/api/profile/me`, `/api/profile/view` | GET | Data pribadi dan identitas |
| Update Profil | ⚠️ [Perlu Verifikasi] | `/api/profile/update` | PUT/PATCH | Ubah data pribadi |

#### Permission & Authorization
- Hanya bisa melihat data miliknya sendiri
- Tidak bisa mengakses data karyawan lain
- Tidak bisa melihat fitur HR

---

### Role 2: HR
#### Menu Navigasi yang Harus Ditampilkan
```
Navbar HR
├── Beranda (Dashboard)
├── Data Absensi
├── Pengajuan Izin
├── Pengajuan Cuti
└── Penggajian
```

#### Fitur yang Tersedia
| Fitur | Status | Endpoint | Method | Notes |
|-------|--------|----------|--------|-------|
| Melihat Detail Data Absensi Karyawan | ✅ [Asumsikan Working] | `/api/hr/absensi/list`, `/api/hr/absensi/detail/:id` | GET | Laporan lengkap per karyawan |
| Filter & Export Absensi | ⚠️ [Perlu Verifikasi] | `/api/hr/absensi/filter` | GET | Filter: tanggal, karyawan, status |
| Melihat Pengajuan Izin | ✅ [Working (via RN screens)] | `/api/izins` | GET | Status & aksi approve/reject tersedia di layar Approval Izin (RN) |

| Approve Pengajuan Izin | ❌ NOT IMPLEMENTED | `/api/hr/izin/approve/:id` | POST | **HARUS DIBUAT** |
| Reject Pengajuan Izin | ❌ NOT IMPLEMENTED | `/api/hr/izin/reject/:id` | POST | **HARUS DIBUAT** |
| Melihat Pengajuan Cuti | ✅ [Working (via RN screens)] | `/api/cutis` | GET | Status & aksi approve/reject tersedia di layar Approval Cuti (RN) |

| Approve Pengajuan Cuti | ❌ NOT IMPLEMENTED | `/api/hr/cuti/approve/:id` | POST | **HARUS DIBUAT** |
| Reject Pengajuan Cuti | ❌ NOT IMPLEMENTED | `/api/hr/cuti/reject/:id` | POST | **HARUS DIBUAT** |
| Lihat Riwayat Status Cuti | ❌ NOT IMPLEMENTED | `/api/hr/cuti/history/:id` | GET | **HARUS DIBUAT** |
| Kelola Penggajian | ⚠️ [Perlu Verifikasi] | `/api/hr/penggajian/list` | GET | Daftar penggajian |
| Update Status Penggajian Manual | ❌ NOT IMPLEMENTED | `/api/hr/penggajian/update-status/:id` | PUT/PATCH | **HARUS DIBUAT** |
| Generate Laporan Penggajian | ⚠️ [Perlu Verifikasi] | `/api/hr/penggajian/report` | GET | Export PDF/Excel |

#### Permission & Authorization
- Bisa melihat data semua karyawan
- Bisa approve/reject pengajuan
- Bisa update status penggajian
- Tidak bisa mengakses fitur karyawan biasa

---

## ❌ Daftar Error Kritis

### Ringkasan Error
| No. | Kategori | Error | Severity | Status |
|-----|----------|-------|----------|--------|
| 1 | Pengajuan Cuti | Form tidak bisa disubmit | 🔴 CRITICAL | Debugging |
| 2 | HR - Izin | Fitur approval belum ada | 🟠 HIGH | Development |
| 3 | HR - Cuti | Fitur approval belum ada | 🟠 HIGH | Development |
| 4 | HR - Penggajian | Update status belum ada | 🟠 HIGH | Development |
| 5 | Data Sync | Data tidak muncul di dashboard HR | 🔴 CRITICAL | Debugging |

---

## 🐛 Error Bagian Karyawan

### ERROR #1: Pengajuan Cuti Tidak Dapat Disubmit

#### 📊 Detail Error
- **Modul:** Fitur Pengajuan Cuti (Karyawan)
- **Gejala:** Form diisi lengkap → Tombol submit ditekan → Data tidak tersimpan / Proses gagal
- **Impact:** Karyawan tidak bisa mengajukan cuti
- **Severity:** 🔴 CRITICAL
- **Estimated Bug Location:** Frontend form + Backend API + Database

#### 🔍 Checklist Debugging Frontend

**1. Validasi Form (Client-Side)**
```
□ Apakah ada error message saat submit?
  └─ Lihat: Browser Console (F12 → Console)
  
□ Validasi field form:
  - Tanggal mulai cuti (start_date)
    □ Format: YYYY-MM-DD?
    □ Apakah required?
    □ Apakah ada validasi range tanggal (tidak boleh masa lalu)?
  - Tanggal akhir cuti (end_date)
    □ Format: YYYY-MM-DD?
    □ Apakah end_date > start_date?
  - Alasan cuti (reason)
    □ Apakah required?
    □ Minimum character length?
    □ Maximum character length?
  - File/Dokumen (document)
    □ Apakah required atau optional?
    □ Format file yang diizinkan?
    □ Ukuran file maksimal?
    
□ Apakah ada error handling untuk setiap field?
  └─ Tambahkan: console.log() untuk setiap validasi
  
□ Apakah form object dibuat dengan benar?
  └─ Cek: Structure form data sebelum dikirim ke backend

□ Apakah tombol submit diaktifkan dengan benar?
  └─ Cek: Button disabled state, onClick handler
```

**2. Network Request (Client-Side)**
```
□ Buka DevTools → Network Tab
□ Isi form dan submit
□ Cari request POST ke endpoint cuti
  
□ Verifikasi Request:
  - HTTP Method: POST ✓
  - URL: /api/cuti/submit atau /api/cuti/create ✓
  - Headers:
    □ Content-Type: application/json ✓
    □ Authorization: Bearer {token} ✓
    □ User-Agent, Accept, dll normal ✓
  - Body (Request Payload):
    □ Semua field terkirim?
    □ Format data sesuai?
    □ User ID / Token terkirim?
    
□ Verifikasi Response:
  - Status Code:
    □ 200 OK → Cek response body
    □ 201 Created → Berhasil (tapi cek DB)
    □ 400 Bad Request → Validasi error, lihat error message
    □ 401 Unauthorized → Token expired / invalid
    □ 403 Forbidden → Permission denied
    □ 404 Not Found → Endpoint tidak ada
    □ 500 Internal Server Error → Backend error
  - Response Body:
    □ Apakah ada error message?
    □ Apakah ada error code?
    □ Apakah response format sesuai?
    
□ Console Output di Browser:
  - Error message apa yang keluar?
  - Stack trace ada?
  - Network error atau application error?
```

**3. State Management (Frontend)**
```
React / Vue / Angular:
□ Apakah state "loading" diset saat submit?
□ Apakah state "error" ditangani?
□ Apakah state "success" ada?
□ Apakah form reset setelah submit berhasil?

Redux / Vuex / Pinia:
□ Apakah action dispatch benar?
□ Apakah reducer/mutation update state?
□ Apakah dispatch call endpoint yang benar?

Error State:
□ Apakah error message ditampilkan ke user?
□ Apakah ada retry button?
```

**4. Form Component Code Review**
```
Pertanyaan untuk Cek:
□ Import dependencies (axios, fetch, form library)?
□ Component initialized dengan benar?
□ Event handler onClick submit benar?
□ Apakah ada preventDefault() di submit?
□ Data form dikumpulkan dengan benar?
□ Endpoint string hardcoded atau dari config?
□ Headers dan auth token diset dengan benar?
```

#### 🔍 Checklist Debugging Backend

**1. Route & Controller (Backend)**
```
□ Apakah route endpoint terdaftar?
  └─ File routing: routes/cuti.js, routes/api.js, atau sejenisnya
  └─ Route: POST /api/cuti/submit atau /api/cuti/create
  └─ Method handler ditunjuk ke controller yang benar?
  
□ Apakah controller method ada?
  └─ Function: createCuti(), submitCuti(), atau yang sesuai
  └─ Middleware auth terinstall di route ini?
  └─ Middleware validation terinstall di route ini?
  
□ Controller Code Logic:
  - Apakah menerima request body dengan benar?
  - Apakah validasi input dilakukan?
  - Apakah validasi business logic dilakukan?
    □ start_date tidak boleh < hari ini
    □ end_date > start_date
    □ Cek saldo cuti karyawan
    □ Cek apakah sudah ada pengajuan yang overlap
  - Apakah call ke model/service untuk insert ke DB?
  - Apakah response dikirim dengan format benar?
  - Apakah ada error handling?
```

**2. Request Validation (Backend)**
```
□ Apakah middleware validation ada?
  └─ Contoh: express-validator, joi, yup
  
□ Validasi field yang dicek:
  □ start_date: required, format date, not in past
  □ end_date: required, format date, > start_date
  □ reason: required, min length, max length
  □ document: optional atau required?, file type check
  
□ Apakah validation error dikembalikan dengan format benar?
  └─ Status 400, message jelas, field error teridentifikasi
  
□ Apakah validation error ditampilkan di frontend?
```

**3. Database Insert (Backend)**
```
□ Apakah koneksi database stabil?
  └─ Test: SELECT 1 (simple query)
  
□ Apakah table 'cuti' ada dan struktur benar?
  └─ Tabel: cuti
  └─ Kolom yang harus ada:
    - id (primary key, auto increment)
    - user_id (foreign key → users)
    - start_date (date)
    - end_date (date)
    - reason (text)
    - document_url (string, nullable)
    - status (enum: 'pending', 'approved', 'rejected')
    - created_at (timestamp)
    - updated_at (timestamp)
    - approved_by (user_id HR, nullable)
    - approval_date (date, nullable)
    - notes (text, nullable)
    
□ Apakah query INSERT benar?
  └─ Query: INSERT INTO cuti (user_id, start_date, end_date, reason, status, created_at) VALUES (?, ?, ?, ?, 'pending', NOW())
  └─ Apakah parameter binding benar?
  └─ Apakah lastInsertId() tersedia?
  
□ Apakah ada unique constraint yang tercum?
  └─ Contoh: User tidak boleh punya 2 cuti dengan tanggal overlap yang pending
  
□ Test Insert Manual:
  ```sql
  INSERT INTO cuti (user_id, start_date, end_date, reason, status, created_at)
  VALUES (1, '2026-06-01', '2026-06-03', 'Liburan', 'pending', NOW());
  SELECT * FROM cuti WHERE user_id = 1;
  ```
```

**4. Relasi & Foreign Key (Backend)**
```
□ Apakah relasi user_id → users.id ada?
  └─ Foreign key constraint setup?
  
□ Apakah user_id dari request sesuai dengan user yang login?
  └─ Never trust client input!
  └─ Ambil user_id dari: req.user.id atau req.session.user_id
  
□ Apakah ada validasi: user_id di database?
  └─ Query: SELECT * FROM users WHERE id = ?
  └─ Jika tidak ada, return 404
  
□ Apakah relasi cuti_id → approved_by (HR user_id) sudah ada?
  └─ Untuk fitur approval nanti
```

**5. Error Handling & Response (Backend)**
```
□ Apakah try-catch ada di controller?

□ Error handling untuk berbagai kasus:
  □ Validation error → 400 + error details
  □ User not found → 404
  □ Database error → 500 + generic error message
  □ Permission denied → 403
  □ Success → 201 + success message + data
  
□ Apakah response format konsisten?
  └─ Contoh format:
    {
      "success": true/false,
      "message": "string",
      "data": { ... } atau null,
      "errors": { ... } atau null
    }
  
□ Apakah error logging ada?
  └─ Log error ke file atau monitoring service
  └─ Include: timestamp, user_id, error message, stack trace
```

#### 🔍 Checklist Debugging Database

**1. Tabel Structure**
```sql
-- Check table struktur
DESCRIBE cuti;
-- atau
SHOW CREATE TABLE cuti;

-- Harus ada kolom:
-- id (INT PRIMARY KEY AUTO_INCREMENT)
-- user_id (INT NOT NULL, FOREIGN KEY)
-- start_date (DATE NOT NULL)
-- end_date (DATE NOT NULL)
-- reason (TEXT)
-- status (ENUM('pending','approved','rejected') DEFAULT 'pending')
-- created_at (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
-- updated_at (TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
```

**2. Test Insert Manual**
```sql
-- Gunakan test user ID (misal: 1)
INSERT INTO cuti (user_id, start_date, end_date, reason, status, created_at)
VALUES (1, '2026-06-01', '2026-06-05', 'Liburan keluarga', 'pending', NOW());

-- Cek apakah berhasil
SELECT * FROM cuti WHERE user_id = 1 ORDER BY created_at DESC;

-- Cek jumlah baris
SELECT COUNT(*) FROM cuti;

-- Cek error
-- Jika ada error constraint, lihat error detail
```

**3. Check Relationships**
```sql
-- Cek apakah user_id ada di tabel users
SELECT * FROM users WHERE id = 1;

-- Cek foreign key constraint
SELECT CONSTRAINT_NAME 
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
WHERE TABLE_NAME='cuti' AND COLUMN_NAME='user_id';

-- Cek apakah ada data orphan (user_id tidak ada di users)
SELECT * FROM cuti c 
WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.id = c.user_id);
```

#### 🔧 Solusi Troubleshooting untuk ERROR #1

**Jika Error: Validasi Field**
```javascript
// Frontend: Tambahkan console.log
const handleSubmitCuti = async (formData) => {
  console.log('Form Data:', formData);
  console.log('Start Date:', formData.start_date);
  console.log('End Date:', formData.end_date);
  console.log('Reason:', formData.reason);
  // Cek validasi
  if (!formData.start_date || !formData.end_date) {
    console.error('Missing required fields');
    return;
  }
  // Send to backend
};
```

**Jika Error: 400 Bad Request**
```
Kemungkinan: Validasi backend fail
Solusi:
1. Cek error message di response
2. Tambahkan console.log di backend validasi
3. Cek format request body (JSON?)
4. Cek headers Content-Type
```

**Jika Error: 401 Unauthorized**
```
Kemungkinan: Token tidak dikirim atau expired
Solusi:
1. Verifikasi token ada di localStorage/sessionStorage
2. Cek token di DevTools → Application
3. Cek Authorization header di request
4. Refresh token jika expired
```

**Jika Error: 500 Internal Server Error**
```
Kemungkinan: Database error atau server crash
Solusi:
1. Cek server log (console backend)
2. Cek database connection
3. Cek SQL query error
4. Cek database disk space
```

**Jika Success tapi Data Tidak Muncul di Database**
```
Kemungkinan: Commit transaction tidak terjadi
Solusi:
1. Verifikasi auto-commit di database
2. Cek apakah ada rollback
3. Cek apakah ada transaction management
4. Manual query untuk cek data
```

---

## 🏢 Error Bagian HR

### ERROR #2: Approval Izin belum konsisten terintegrasi (lihat RN screens)

#### 📊 Detail Error
- **Modul:** Fitur Approval Pengajuan Izin (HR Dashboard)
- **Gejala:** 
  - Dashboard HR menampilkan list pengajuan izin
  - Tapi tidak ada button/action untuk approve/reject
  - Status pengajuan tidak bisa diubah manual
- **Impact:** HR tidak bisa approve/reject izin karyawan → Izin menumpuk, proses terhambat
- **Severity:** 🟠 HIGH
- **Estimated Bug Location:** Frontend HR component + Backend API endpoints (NOT IMPLEMENTED)

#### 📋 Requirements Fitur Approval Izin

**Status Flow yang Diinginkan:**
```
┌─────────────────────────────────────────────────────────┐
│              Status Flow Pengajuan Izin                  │
└─────────────────────────────────────────────────────────┘

Karyawan Submit
    ↓
Pending (Status awal)
    ↓
┌─────────────────┬──────────────────┐
│                 │                  │
↓                 ↓
Approved       Rejected
(HR approve)   (HR reject)
    ↓                ↓
Izin Berlaku   Izin Ditolak
```

**Status Enum Database:**
```
status: ENUM('pending', 'approved', 'rejected')
DEFAULT: 'pending'
```

#### 🔧 Implementasi Backend - Endpoint Approval Izin

**1. Create API Endpoints**
```
# Endpoint 1: Get List Pengajuan Izin (untuk HR Dashboard)
GET /api/hr/izin/list
Headers: Authorization: Bearer {token}
Query Params (optional):
  - status: pending | approved | rejected
  - karyawan_id: {user_id}
  - start_date: YYYY-MM-DD
  - end_date: YYYY-MM-DD

Response (200):
{
  "success": true,
  "data": [
    {
      "id": 1,
      "karyawan": {
        "id": 1,
        "nama": "John Doe",
        "email": "john@company.com"
      },
      "tanggal_mulai": "2026-05-20",
      "tanggal_akhir": "2026-05-22",
      "jenis_izin": "Izin Sakit",
      "alasan": "Demam tinggi",
      "status": "pending",
      "dokumen_url": null,
      "created_at": "2026-05-18T10:00:00Z",
      "updated_at": "2026-05-18T10:00:00Z"
    },
    ...
  ]
}

---

# Endpoint 2: Approve Pengajuan Izin
POST /api/hr/izin/approve/:id
Headers: Authorization: Bearer {token}
Body:
{
  "notes": "Disetujui" // optional
}

Response (200):
{
  "success": true,
  "message": "Pengajuan izin disetujui",
  "data": {
    "id": 1,
    "status": "approved",
    "approved_by": 5, // HR user_id
    "approval_date": "2026-05-18",
    "notes": "Disetujui"
  }
}

---

# Endpoint 3: Reject Pengajuan Izin
POST /api/hr/izin/reject/:id
Headers: Authorization: Bearer {token}
Body:
{
  "notes": "Alasan penolakan" // optional tapi recommended
}

Response (200):
{
  "success": true,
  "message": "Pengajuan izin ditolak",
  "data": {
    "id": 1,
    "status": "rejected",
    "rejected_by": 5, // HR user_id
    "rejection_date": "2026-05-18",
    "notes": "Alasan penolakan"
  }
}
```

**2. Database Schema Update (jika belum ada)**
```sql
-- Alter table izin untuk menambah kolom approval
ALTER TABLE izin ADD COLUMN (
  approved_by INT NULL,
  approval_date DATE NULL,
  rejected_by INT NULL,
  rejection_date DATE NULL,
  notes TEXT NULL,
  FOREIGN KEY (approved_by) REFERENCES users(id),
  FOREIGN KEY (rejected_by) REFERENCES users(id)
);

-- Index untuk query lebih cepat
CREATE INDEX idx_izin_status ON izin(status);
CREATE INDEX idx_izin_user ON izin(user_id);
CREATE INDEX idx_izin_approved_by ON izin(approved_by);
```

**3. Controller Code (Node.js/Express - Example)**
```javascript
// controllers/hrController.js

// Get list pengajuan izin
exports.getIzinList = async (req, res) => {
  try {
    const { status, karyawan_id, start_date, end_date } = req.query;
    
    // Build query
    let query = `
      SELECT 
        i.id, i.user_id, i.tanggal_mulai, i.tanggal_akhir,
        i.jenis_izin, i.alasan, i.status, i.dokumen_url,
        i.created_at, i.updated_at,
        u.id as karyawan_id, u.nama, u.email,
        hr.nama as approved_by_nama
      FROM izin i
      JOIN users u ON i.user_id = u.id
      LEFT JOIN users hr ON i.approved_by = hr.id
      WHERE 1=1
    `;
    
    const params = [];
    
    if (status) {
      query += ` AND i.status = ?`;
      params.push(status);
    }
    
    if (karyawan_id) {
      query += ` AND i.user_id = ?`;
      params.push(karyawan_id);
    }
    
    if (start_date) {
      query += ` AND i.tanggal_mulai >= ?`;
      params.push(start_date);
    }
    
    if (end_date) {
      query += ` AND i.tanggal_akhir <= ?`;
      params.push(end_date);
    }
    
    query += ` ORDER BY i.created_at DESC`;
    
    const [results] = await db.query(query, params);
    
    return res.status(200).json({
      success: true,
      data: results
    });
  } catch (error) {
    console.error('Error getIzinList:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching izin list',
      error: error.message
    });
  }
};

// Approve izin
exports.approveIzin = async (req, res) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;
    const hr_user_id = req.user.id; // dari middleware auth
    
    // Validasi: izin harus ada dan status pending
    const [izin] = await db.query('SELECT * FROM izin WHERE id = ?', [id]);
    
    if (izin.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pengajuan izin tidak ditemukan'
      });
    }
    
    if (izin[0].status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Pengajuan izin sudah di-${izin[0].status}, tidak bisa diubah`
      });
    }
    
    // Update status ke approved
    const approval_date = new Date().toISOString().split('T')[0];
    
    await db.query(
      `UPDATE izin SET status = ?, approved_by = ?, approval_date = ?, notes = ?, updated_at = NOW()
       WHERE id = ?`,
      ['approved', hr_user_id, approval_date, notes || null, id]
    );
    
    // Get updated data
    const [updated] = await db.query('SELECT * FROM izin WHERE id = ?', [id]);
    
    return res.status(200).json({
      success: true,
      message: 'Pengajuan izin disetujui',
      data: updated[0]
    });
  } catch (error) {
    console.error('Error approveIzin:', error);
    return res.status(500).json({
      success: false,
      message: 'Error approving izin',
      error: error.message
    });
  }
};

// Reject izin
exports.rejectIzin = async (req, res) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;
    const hr_user_id = req.user.id;
    
    // Validasi
    const [izin] = await db.query('SELECT * FROM izin WHERE id = ?', [id]);
    
    if (izin.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pengajuan izin tidak ditemukan'
      });
    }
    
    if (izin[0].status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Pengajuan izin sudah di-${izin[0].status}, tidak bisa diubah`
      });
    }
    
    // Update status ke rejected
    const rejection_date = new Date().toISOString().split('T')[0];
    
    await db.query(
      `UPDATE izin SET status = ?, rejected_by = ?, rejection_date = ?, notes = ?, updated_at = NOW()
       WHERE id = ?`,
      ['rejected', hr_user_id, rejection_date, notes, id]
    );
    
    const [updated] = await db.query('SELECT * FROM izin WHERE id = ?', [id]);
    
    return res.status(200).json({
      success: true,
      message: 'Pengajuan izin ditolak',
      data: updated[0]
    });
  } catch (error) {
    console.error('Error rejectIzin:', error);
    return res.status(500).json({
      success: false,
      message: 'Error rejecting izin',
      error: error.message
    });
  }
};
```

**4. Route Setup (Express)**
```javascript
// routes/hr.js
const express = require('express');
const router = express.Router();
const { verifyToken, verifyRole } = require('../middleware/auth');
const hrController = require('../controllers/hrController');

// Middleware: hanya HR yang bisa akses
const requireHR = [verifyToken, verifyRole('HR')];

// List pengajuan izin
router.get('/izin/list', requireHR, hrController.getIzinList);

// Approve izin
router.post('/izin/approve/:id', requireHR, hrController.approveIzin);

// Reject izin
router.post('/izin/reject/:id', requireHR, hrController.rejectIzin);

module.exports = router;
```

#### 🎨 Implementasi Frontend - UI Approval Izin

**1. Component Structure**
```jsx
// components/hr/IzinApprovalList.jsx

import React, { useState, useEffect } from 'react';
import { fetchIzinList, approveIzin, rejectIzin } from '../../api/hrApi';

const IzinApprovalList = () => {
  const [izinList, setIzinList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('pending');
  const [selectedNote, setSelectedNote] = useState('');
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    loadIzinList();
  }, [filter]);

  const loadIzinList = async () => {
    setLoading(true);
    try {
      const response = await fetchIzinList({ status: filter });
      setIzinList(response.data);
    } catch (error) {
      console.error('Error loading izin list:', error);
      alert('Gagal memuat data pengajuan izin');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    setProcessingId(id);
    try {
      await approveIzin(id, { notes: selectedNote });
      alert('Pengajuan izin disetujui');
      loadIzinList();
      setSelectedNote('');
    } catch (error) {
      console.error('Error approving izin:', error);
      alert('Gagal menyetujui pengajuan izin');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id) => {
    setProcessingId(id);
    try {
      await rejectIzin(id, { notes: selectedNote });
      alert('Pengajuan izin ditolak');
      loadIzinList();
      setSelectedNote('');
    } catch (error) {
      console.error('Error rejecting izin:', error);
      alert('Gagal menolak pengajuan izin');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="izin-approval-container">
      <h2>Persetujuan Pengajuan Izin</h2>
      
      {/* Filter */}
      <div className="filter-section">
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="">All</option>
        </select>
      </div>

      {/* Loading State */}
      {loading && <p>Memuat data...</p>}

      {/* Izin List */}
      {!loading && izinList.length === 0 && <p>Tidak ada pengajuan izin</p>}

      {!loading && izinList.length > 0 && (
        <table className="izin-table">
          <thead>
            <tr>
              <th>Karyawan</th>
              <th>Jenis Izin</th>
              <th>Tanggal Mulai</th>
              <th>Tanggal Akhir</th>
              <th>Alasan</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {izinList.map((izin) => (
              <tr key={izin.id} className={`status-${izin.status}`}>
                <td>{izin.karyawan?.nama}</td>
                <td>{izin.jenis_izin}</td>
                <td>{izin.tanggal_mulai}</td>
                <td>{izin.tanggal_akhir}</td>
                <td>{izin.alasan}</td>
                <td>
                  <span className={`badge badge-${izin.status}`}>
                    {izin.status}
                  </span>
                </td>
                <td>
                  {izin.status === 'pending' && (
                    <div className="action-buttons">
                      <textarea
                        placeholder="Catatan (opsional)"
                        value={selectedNote}
                        onChange={(e) => setSelectedNote(e.target.value)}
                        rows="2"
                      />
                      <button
                        onClick={() => handleApprove(izin.id)}
                        disabled={processingId === izin.id}
                        className="btn-approve"
                      >
                        ✓ Setujui
                      </button>
                      <button
                        onClick={() => handleReject(izin.id)}
                        disabled={processingId === izin.id}
                        className="btn-reject"
                      >
                        ✗ Tolak
                      </button>
                    </div>
                  )}
                  {izin.status !== 'pending' && (
                    <span className="status-final">
                      Sudah di-{izin.status}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default IzinApprovalList;
```

**2. CSS Styling**
```css
.izin-approval-container {
  padding: 20px;
}

.filter-section {
  margin-bottom: 20px;
}

.filter-section select {
  padding: 8px 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.izin-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
}

.izin-table th,
.izin-table td {
  border: 1px solid #ddd;
  padding: 12px;
  text-align: left;
}

.izin-table th {
  background-color: #f5f5f5;
  font-weight: bold;
}

.badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: bold;
}

.badge-pending {
  background-color: #fff3cd;
  color: #856404;
}

.badge-approved {
  background-color: #d4edda;
  color: #155724;
}

.badge-rejected {
  background-color: #f8d7da;
  color: #721c24;
}

.action-buttons {
  display: flex;
  gap: 10px;
  flex-direction: column;
}

.action-buttons textarea {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-family: Arial, sans-serif;
  font-size: 12px;
  resize: vertical;
}

.btn-approve,
.btn-reject {
  padding: 8px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  font-weight: bold;
}

.btn-approve {
  background-color: #28a745;
  color: white;
}

.btn-approve:hover {
  background-color: #218838;
}

.btn-reject {
  background-color: #dc3545;
  color: white;
}

.btn-reject:hover {
  background-color: #c82333;
}

.btn-approve:disabled,
.btn-reject:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.status-final {
  color: #666;
  font-style: italic;
}
```

---

### ERROR #3: Belum Ada Fitur Approval Pengajuan Cuti

#### 📊 Detail Error
- **Modul:** Fitur Approval Pengajuan Cuti (HR Dashboard)
- **Gejala:**
  - Dashboard HR menampilkan list pengajuan cuti
  - Tidak ada button/action untuk approve/reject
  - Tidak ada riwayat status pengajuan
  - Status tidak bisa diubah manual
- **Impact:** HR tidak bisa approve/reject cuti → Cuti menumpuk, penjadwalan kerja terhambat
- **Severity:** 🟠 HIGH
- **Estimated Bug Location:** Frontend HR component + Backend API endpoints (NOT IMPLEMENTED)

#### 📋 Requirements Fitur Approval Cuti

**Status Flow yang Diinginkan:**
```
┌─────────────────────────────────────────────────────────┐
│              Status Flow Pengajuan Cuti                  │
└─────────────────────────────────────────────────────────┘

Karyawan Submit
    ↓
Pending (Status awal)
    ↓
┌──────────────────┬───────────────────┐
│                  │                   │
↓                  ↓
Approved        Rejected
(HR approve)    (HR reject)
    ↓                ↓
Cuti Berlaku    Cuti Ditolak
    ↓
Riwayat tersimpan di tabel cuti_history
```

**Status Enum Database:**
```
status: ENUM('pending', 'approved', 'rejected')
DEFAULT: 'pending'
```

#### 🔧 Implementasi Backend - Endpoint Approval Cuti

**1. Database Schema (sama seperti izin, + history table)**
```sql
-- Alter table cuti untuk menambah kolom approval
ALTER TABLE cuti ADD COLUMN (
  approved_by INT NULL,
  approval_date DATE NULL,
  rejected_by INT NULL,
  rejection_date DATE NULL,
  notes TEXT NULL,
  FOREIGN KEY (approved_by) REFERENCES users(id),
  FOREIGN KEY (rejected_by) REFERENCES users(id)
);

-- Buat table history untuk tracking approval history
CREATE TABLE cuti_history (
  id INT PRIMARY KEY AUTO_INCREMENT,
  cuti_id INT NOT NULL,
  user_id INT NOT NULL, -- HR yang melakukan approval
  action ENUM('approve', 'reject') NOT NULL,
  old_status ENUM('pending', 'approved', 'rejected'),
  new_status ENUM('pending', 'approved', 'rejected'),
  notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (cuti_id) REFERENCES cuti(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Index untuk query lebih cepat
CREATE INDEX idx_cuti_status ON cuti(status);
CREATE INDEX idx_cuti_user ON cuti(user_id);
CREATE INDEX idx_cuti_history ON cuti_history(cuti_id);
```

**2. Create API Endpoints**
```
# Endpoint 1: Get List Pengajuan Cuti
GET /api/hr/cuti/list
Headers: Authorization: Bearer {token}
Query Params (optional):
  - status: pending | approved | rejected
  - karyawan_id: {user_id}
  - start_date: YYYY-MM-DD
  - end_date: YYYY-MM-DD

Response (200):
{
  "success": true,
  "data": [
    {
      "id": 1,
      "karyawan": {
        "id": 1,
        "nama": "John Doe",
        "email": "john@company.com"
      },
      "tanggal_mulai": "2026-06-01",
      "tanggal_akhir": "2026-06-05",
      "alasan": "Liburan keluarga",
      "status": "pending",
      "created_at": "2026-05-18T10:00:00Z"
    }
  ]
}

---

# Endpoint 2: Approve Pengajuan Cuti
POST /api/hr/cuti/approve/:id
Headers: Authorization: Bearer {token}
Body:
{
  "notes": "Disetujui"
}

Response (200):
{
  "success": true,
  "message": "Pengajuan cuti disetujui",
  "data": {
    "id": 1,
    "status": "approved"
  }
}

---

# Endpoint 3: Reject Pengajuan Cuti
POST /api/hr/cuti/reject/:id
Headers: Authorization: Bearer {token}
Body:
{
  "notes": "Alasan penolakan"
}

Response (200):
{
  "success": true,
  "message": "Pengajuan cuti ditolak",
  "data": {
    "id": 1,
    "status": "rejected"
  }
}

---

# Endpoint 4: Get History Cuti (untuk tracking)
GET /api/hr/cuti/history/:id
Headers: Authorization: Bearer {token}

Response (200):
{
  "success": true,
  "data": [
    {
      "id": 1,
      "action": "approve",
      "old_status": "pending",
      "new_status": "approved",
      "user": { "id": 5, "nama": "Admin HR" },
      "notes": "Disetujui",
      "created_at": "2026-05-18T11:00:00Z"
    }
  ]
}
```

**3. Controller Code (Node.js/Express)**
```javascript
// controllers/hrController.js

// Get list cuti
exports.getCutiList = async (req, res) => {
  try {
    const { status, karyawan_id, start_date, end_date } = req.query;
    
    let query = `
      SELECT 
        c.id, c.user_id, c.tanggal_mulai, c.tanggal_akhir,
        c.alasan, c.status, c.created_at, c.updated_at,
        u.id as karyawan_id, u.nama, u.email
      FROM cuti c
      JOIN users u ON c.user_id = u.id
      WHERE 1=1
    `;
    
    const params = [];
    
    if (status) {
      query += ` AND c.status = ?`;
      params.push(status);
    }
    
    if (karyawan_id) {
      query += ` AND c.user_id = ?`;
      params.push(karyawan_id);
    }
    
    if (start_date) {
      query += ` AND c.tanggal_mulai >= ?`;
      params.push(start_date);
    }
    
    if (end_date) {
      query += ` AND c.tanggal_akhir <= ?`;
      params.push(end_date);
    }
    
    query += ` ORDER BY c.created_at DESC`;
    
    const [results] = await db.query(query, params);
    
    return res.status(200).json({
      success: true,
      data: results
    });
  } catch (error) {
    console.error('Error getCutiList:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching cuti list'
    });
  }
};

// Approve cuti
exports.approveCuti = async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    const { id } = req.params;
    const { notes } = req.body;
    const hr_user_id = req.user.id;
    
    await connection.beginTransaction();
    
    // Get cuti data
    const [cuti] = await connection.query('SELECT * FROM cuti WHERE id = ?', [id]);
    
    if (cuti.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Pengajuan cuti tidak ditemukan'
      });
    }
    
    if (cuti[0].status !== 'pending') {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: `Pengajuan cuti sudah di-${cuti[0].status}`
      });
    }
    
    // Update status
    const approval_date = new Date().toISOString().split('T')[0];
    
    await connection.query(
      `UPDATE cuti SET status = ?, approved_by = ?, approval_date = ?, notes = ?, updated_at = NOW()
       WHERE id = ?`,
      ['approved', hr_user_id, approval_date, notes || null, id]
    );
    
    // Insert history
    await connection.query(
      `INSERT INTO cuti_history (cuti_id, user_id, action, old_status, new_status, notes, created_at)
       VALUES (?, ?, 'approve', ?, 'approved', ?, NOW())`,
      [id, hr_user_id, cuti[0].status, notes || null]
    );
    
    await connection.commit();
    
    const [updated] = await connection.query('SELECT * FROM cuti WHERE id = ?', [id]);
    
    return res.status(200).json({
      success: true,
      message: 'Pengajuan cuti disetujui',
      data: updated[0]
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error approveCuti:', error);
    return res.status(500).json({
      success: false,
      message: 'Error approving cuti'
    });
  } finally {
    connection.release();
  }
};

// Reject cuti
exports.rejectCuti = async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    const { id } = req.params;
    const { notes } = req.body;
    const hr_user_id = req.user.id;
    
    await connection.beginTransaction();
    
    const [cuti] = await connection.query('SELECT * FROM cuti WHERE id = ?', [id]);
    
    if (cuti.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Pengajuan cuti tidak ditemukan'
      });
    }
    
    if (cuti[0].status !== 'pending') {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: `Pengajuan cuti sudah di-${cuti[0].status}`
      });
    }
    
    const rejection_date = new Date().toISOString().split('T')[0];
    
    await connection.query(
      `UPDATE cuti SET status = ?, rejected_by = ?, rejection_date = ?, notes = ?, updated_at = NOW()
       WHERE id = ?`,
      ['rejected', hr_user_id, rejection_date, notes, id]
    );
    
    await connection.query(
      `INSERT INTO cuti_history (cuti_id, user_id, action, old_status, new_status, notes, created_at)
       VALUES (?, ?, 'reject', ?, 'rejected', ?, NOW())`,
      [id, hr_user_id, cuti[0].status, notes]
    );
    
    await connection.commit();
    
    const [updated] = await connection.query('SELECT * FROM cuti WHERE id = ?', [id]);
    
    return res.status(200).json({
      success: true,
      message: 'Pengajuan cuti ditolak',
      data: updated[0]
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error rejectCuti:', error);
    return res.status(500).json({
      success: false,
      message: 'Error rejecting cuti'
    });
  } finally {
    connection.release();
  }
};

// Get cuti history
exports.getCutiHistory = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [history] = await db.query(`
      SELECT 
        ch.id, ch.action, ch.old_status, ch.new_status, ch.notes, ch.created_at,
        u.id as hr_id, u.nama as hr_nama
      FROM cuti_history ch
      JOIN users u ON ch.user_id = u.id
      WHERE ch.cuti_id = ?
      ORDER BY ch.created_at DESC
    `, [id]);
    
    return res.status(200).json({
      success: true,
      data: history
    });
  } catch (error) {
    console.error('Error getCutiHistory:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching cuti history'
    });
  }
};
```

**4. Route Setup**
```javascript
// routes/hr.js
router.get('/cuti/list', requireHR, hrController.getCutiList);
router.post('/cuti/approve/:id', requireHR, hrController.approveCuti);
router.post('/cuti/reject/:id', requireHR, hrController.rejectCuti);
router.get('/cuti/history/:id', requireHR, hrController.getCutiHistory);
```

#### 🎨 Implementasi Frontend - UI Approval Cuti

Frontend implementation hampir sama dengan izin, dengan penambahan fitur history. Lihat komponen di error #2 untuk base code.

**Tambahan: Component untuk History**
```jsx
// components/hr/CutiHistory.jsx

const CutiHistory = ({ cutiId }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadHistory();
  }, [cutiId]);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const response = await fetchCutiHistory(cutiId);
      setHistory(response.data);
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="history-container">
      <h3>Riwayat Perubahan Status</h3>
      {loading && <p>Memuat...</p>}
      {history.length === 0 && <p>Belum ada riwayat</p>}
      <ul className="history-list">
        {history.map((item) => (
          <li key={item.id} className={`history-item action-${item.action}`}>
            <span className="action">{item.action.toUpperCase()}</span>
            <span className="status">{item.old_status} → {item.new_status}</span>
            <span className="user">{item.hr_nama}</span>
            <span className="date">{new Date(item.created_at).toLocaleDateString('id-ID')}</span>
            {item.notes && <p className="notes">{item.notes}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
};
```

---

### ERROR #4: Update status penggajian (cukup selaraskan dengan endpoint updatePenggajian di RN)

#### 📊 Detail Error
- **Modul:** Fitur Management Penggajian (HR Dashboard)
- **Gejala:**
  - HR tidak bisa mengubah status penggajian secara manual
  - Tidak ada button/action untuk update status
  - Status mungkin hardcoded atau auto-generated
- **Impact:** HR tidak bisa update status pembayaran → proses penggajian tidak transparan
- **Severity:** 🟠 HIGH
- **Estimated Bug Location:** Frontend HR component + Backend API endpoints (NOT IMPLEMENTED)

#### 📋 Requirements Fitur Update Status Penggajian

**Status Enum yang Diinginkan:**
```
status: ENUM('belum_diproses', 'diproses', 'sudah_dibayar')
DEFAULT: 'belum_diproses'

Deskripsi:
- belum_diproses: Belum mulai proses gaji
- diproses: Sedang diproses (perhitungan gaji, potongan, dll)
- sudah_dibayar: Gaji sudah dibayarkan ke rekening karyawan
```

**Status Flow:**
```
Create Penggajian
    ↓
belum_diproses (default)
    ↓
diproses (HR klik update)
    ↓
sudah_dibayar (HR klik update)
```

#### 🔧 Implementasi Backend - Endpoint Update Status Penggajian

**1. Database Schema**
```sql
-- Tabel penggajian (jika belum ada semua kolom)
CREATE TABLE penggajian (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  bulan INT NOT NULL,
  tahun INT NOT NULL,
  gaji_pokok DECIMAL(12,2),
  tunjangan DECIMAL(12,2) DEFAULT 0,
  potongan DECIMAL(12,2) DEFAULT 0,
  gaji_bersih DECIMAL(12,2),
  status ENUM('belum_diproses', 'diproses', 'sudah_dibayar') DEFAULT 'belum_diproses',
  tanggal_pembayaran DATE NULL,
  metode_pembayaran ENUM('bank', 'transfer', 'cash') DEFAULT 'bank',
  nomor_rekening VARCHAR(20),
  catatan TEXT NULL,
  dibuat_oleh INT,
  diupdate_oleh INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (dibuat_oleh) REFERENCES users(id),
  FOREIGN KEY (diupdate_oleh) REFERENCES users(id)
);

-- Index
CREATE INDEX idx_penggajian_user ON penggajian(user_id);
CREATE INDEX idx_penggajian_status ON penggajian(status);
CREATE INDEX idx_penggajian_bulan_tahun ON penggajian(bulan, tahun);
```

**2. API Endpoints**
```
# Endpoint 1: Get List Penggajian
GET /api/hr/penggajian/list
Query Params:
  - status: belum_diproses | diproses | sudah_dibayar
  - karyawan_id: {user_id}
  - bulan: 1-12
  - tahun: 2026

Response (200):
{
  "success": true,
  "data": [
    {
      "id": 1,
      "karyawan": {
        "id": 1,
        "nama": "John Doe"
      },
      "bulan": 5,
      "tahun": 2026,
      "gaji_pokok": 5000000,
      "tunjangan": 500000,
      "potongan": 250000,
      "gaji_bersih": 5250000,
      "status": "belum_diproses",
      "tanggal_pembayaran": null
    }
  ]
}

---

# Endpoint 2: Update Status Penggajian
PUT /api/hr/penggajian/:id/status
Body:
{
  "status": "diproses" atau "sudah_dibayar",
  "tanggal_pembayaran": "2026-05-31", // optional, terutama jika status = sudah_dibayar
  "catatan": "Catatan perubahan status"
}

Response (200):
{
  "success": true,
  "message": "Status penggajian diupdate",
  "data": {
    "id": 1,
    "status": "diproses",
    "updated_at": "2026-05-18T12:00:00Z"
  }
}

---

# Endpoint 3: Get Detail Penggajian
GET /api/hr/penggajian/:id
Response (200):
{
  "success": true,
  "data": {
    "id": 1,
    "karyawan": {...},
    "bulan": 5,
    "tahun": 2026,
    "gaji_pokok": 5000000,
    "tunjangan": 500000,
    "potongan": 250000,
    "gaji_bersih": 5250000,
    "status": "belum_diproses",
    "tanggal_pembayaran": null,
    "created_at": "2026-05-01T00:00:00Z",
    "updated_at": "2026-05-18T10:00:00Z"
  }
}
```

**3. Controller Code**
```javascript
// controllers/hrController.js

// Get list penggajian
exports.getPenggajianList = async (req, res) => {
  try {
    const { status, karyawan_id, bulan, tahun } = req.query;
    
    let query = `
      SELECT 
        p.id, p.user_id, p.bulan, p.tahun,
        p.gaji_pokok, p.tunjangan, p.potongan, p.gaji_bersih,
        p.status, p.tanggal_pembayaran,
        u.id as karyawan_id, u.nama
      FROM penggajian p
      JOIN users u ON p.user_id = u.id
      WHERE 1=1
    `;
    
    const params = [];
    
    if (status) {
      query += ` AND p.status = ?`;
      params.push(status);
    }
    
    if (karyawan_id) {
      query += ` AND p.user_id = ?`;
      params.push(karyawan_id);
    }
    
    if (bulan) {
      query += ` AND p.bulan = ?`;
      params.push(bulan);
    }
    
    if (tahun) {
      query += ` AND p.tahun = ?`;
      params.push(tahun);
    }
    
    query += ` ORDER BY p.tahun DESC, p.bulan DESC`;
    
    const [results] = await db.query(query, params);
    
    return res.status(200).json({
      success: true,
      data: results
    });
  } catch (error) {
    console.error('Error getPenggajianList:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching penggajian list'
    });
  }
};

// Update status penggajian
exports.updatePenggajianStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, tanggal_pembayaran, catatan } = req.body;
    const hr_user_id = req.user.id;
    
    // Validasi status
    const validStatus = ['belum_diproses', 'diproses', 'sudah_dibayar'];
    if (!validStatus.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status tidak valid'
      });
    }
    
    // Get current penggajian
    const [penggajian] = await db.query('SELECT * FROM penggajian WHERE id = ?', [id]);
    
    if (penggajian.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Data penggajian tidak ditemukan'
      });
    }
    
    // Update status
    let updateQuery = `UPDATE penggajian SET status = ?, diupdate_oleh = ?, updated_at = NOW()`;
    const updateParams = [status, hr_user_id];
    
    if (tanggal_pembayaran) {
      updateQuery += `, tanggal_pembayaran = ?`;
      updateParams.push(tanggal_pembayaran);
    }
    
    if (catatan) {
      updateQuery += `, catatan = ?`;
      updateParams.push(catatan);
    }
    
    updateQuery += ` WHERE id = ?`;
    updateParams.push(id);
    
    await db.query(updateQuery, updateParams);
    
    // Get updated data
    const [updated] = await db.query('SELECT * FROM penggajian WHERE id = ?', [id]);
    
    return res.status(200).json({
      success: true,
      message: 'Status penggajian diupdate',
      data: updated[0]
    });
  } catch (error) {
    console.error('Error updatePenggajianStatus:', error);
    return res.status(500).json({
      success: false,
      message: 'Error updating penggajian status'
    });
  }
};

// Get detail penggajian
exports.getPenggajianDetail = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [penggajian] = await db.query(`
      SELECT 
        p.*,
        u.nama, u.email, u.nip,
        hr.nama as diupdate_oleh_nama
      FROM penggajian p
      JOIN users u ON p.user_id = u.id
      LEFT JOIN users hr ON p.diupdate_oleh = hr.id
      WHERE p.id = ?
    `, [id]);
    
    if (penggajian.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Data penggajian tidak ditemukan'
      });
    }
    
    return res.status(200).json({
      success: true,
      data: penggajian[0]
    });
  } catch (error) {
    console.error('Error getPenggajianDetail:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching penggajian detail'
    });
  }
};
```

**4. Route Setup**
```javascript
router.get('/penggajian/list', requireHR, hrController.getPenggajianList);
router.get('/penggajian/:id', requireHR, hrController.getPenggajianDetail);
router.put('/penggajian/:id/status', requireHR, hrController.updatePenggajianStatus);
```

#### 🎨 Implementasi Frontend - UI Update Status Penggajian

```jsx
// components/hr/PenggajianManagement.jsx

import React, { useState, useEffect } from 'react';
import { fetchPenggajianList, updatePenggajianStatus } from '../../api/hrApi';

const PenggajianManagement = () => {
  const [penggajianList, setPenggajianList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('belum_diproses');
  const [selectedPenggajian, setSelectedPenggajian] = useState(null);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [tanggalPembayaran, setTanggalPembayaran] = useState('');
  const [catatan, setCatatan] = useState('');

  useEffect(() => {
    loadPenggajianList();
  }, [filter]);

  const loadPenggajianList = async () => {
    setLoading(true);
    try {
      const response = await fetchPenggajianList({ status: filter });
      setPenggajianList(response.data);
    } catch (error) {
      console.error('Error loading penggajian:', error);
      alert('Gagal memuat data penggajian');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenUpdateModal = (penggajian) => {
    setSelectedPenggajian(penggajian);
    setNewStatus(penggajian.status);
    setTanggalPembayaran(penggajian.tanggal_pembayaran || '');
    setCatatan(penggajian.catatan || '');
    setShowUpdateModal(true);
  };

  const handleUpdateStatus = async () => {
    try {
      await updatePenggajianStatus(selectedPenggajian.id, {
        status: newStatus,
        tanggal_pembayaran: tanggalPembayaran,
        catatan: catatan
      });
      alert('Status penggajian diupdate');
      setShowUpdateModal(false);
      loadPenggajianList();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Gagal mengupdate status penggajian');
    }
  };

  return (
    <div className="penggajian-container">
      <h2>Manajemen Penggajian</h2>

      <div className="filter-section">
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="belum_diproses">Belum Diproses</option>
          <option value="diproses">Diproses</option>
          <option value="sudah_dibayar">Sudah Dibayar</option>
          <option value="">Semua</option>
        </select>
      </div>

      {loading && <p>Memuat data...</p>}

      {!loading && penggajianList.length === 0 && <p>Tidak ada data penggajian</p>}

      {!loading && penggajianList.length > 0 && (
        <table className="penggajian-table">
          <thead>
            <tr>
              <th>Karyawan</th>
              <th>Bulan/Tahun</th>
              <th>Gaji Bersih</th>
              <th>Status</th>
              <th>Tgl Pembayaran</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {penggajianList.map((item) => (
              <tr key={item.id} className={`status-${item.status}`}>
                <td>{item.nama}</td>
                <td>{item.bulan}/{item.tahun}</td>
                <td>Rp {item.gaji_bersih?.toLocaleString('id-ID')}</td>
                <td>
                  <span className={`badge badge-${item.status}`}>
                    {getStatusLabel(item.status)}
                  </span>
                </td>
                <td>{item.tanggal_pembayaran || '-'}</td>
                <td>
                  <button
                    onClick={() => handleOpenUpdateModal(item)}
                    className="btn-edit"
                  >
                    Update Status
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Modal Update Status */}
      {showUpdateModal && selectedPenggajian && (
        <div className="modal-overlay" onClick={() => setShowUpdateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Update Status Penggajian</h3>
            <p>Karyawan: <strong>{selectedPenggajian.nama}</strong></p>
            <p>Bulan/Tahun: <strong>{selectedPenggajian.bulan}/{selectedPenggajian.tahun}</strong></p>

            <div className="form-group">
              <label>Status Baru:</label>
              <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                <option value="belum_diproses">Belum Diproses</option>
                <option value="diproses">Diproses</option>
                <option value="sudah_dibayar">Sudah Dibayar</option>
              </select>
            </div>

            {newStatus === 'sudah_dibayar' && (
              <div className="form-group">
                <label>Tanggal Pembayaran:</label>
                <input
                  type="date"
                  value={tanggalPembayaran}
                  onChange={(e) => setTanggalPembayaran(e.target.value)}
                />
              </div>
            )}

            <div className="form-group">
              <label>Catatan (opsional):</label>
              <textarea
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                rows="3"
                placeholder="Catatan perubahan status"
              />
            </div>

            <div className="modal-buttons">
              <button onClick={handleUpdateStatus} className="btn-save">
                Simpan
              </button>
              <button onClick={() => setShowUpdateModal(false)} className="btn-cancel">
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const getStatusLabel = (status) => {
  const labels = {
    'belum_diproses': 'Belum Diproses',
    'diproses': 'Diproses',
    'sudah_dibayar': 'Sudah Dibayar'
  };
  return labels[status] || status;
};

export default PenggajianManagement;
```

---

## 🚨 Error Teknis Utama

### ERROR #5: Sinkronisasi Data HR (review apakah real-time/polling sudah sesuai)

#### 📊 Detail Error
- **Masalah Utama:** Saat karyawan mengajukan izin/cuti, data tidak langsung muncul di dashboard HR
- **Gejala:**
  - Karyawan submit pengajuan izin/cuti ✓
  - Response: Success ✓
  - Data masuk database ✓
  - Tapi di dashboard HR: Data tidak muncul ❌
  - Atau: Data muncul setelah refresh halaman (bukan real-time)
- **Impact:** HR tidak bisa langsung approve/reject → Proses approval terhambat
- **Severity:** 🔴 CRITICAL
- **Root Cause:** Data tidak disinkronisasi dari frontend ke HR dashboard secara real-time

#### 🔍 Checklist Debugging - Alur Data Frontend → Backend → Database

**1. Frontend: Karyawan Submit Pengajuan**
```
□ Saat form disubmit:
  ├─ Data dikirim via POST ke endpoint?
  │  └─ Cek: Network Tab → POST /api/izin/submit atau /api/cuti/submit
  │
  ├─ Response status 200/201?
  │  └─ Jika tidak → Cek error response
  │
  ├─ State di frontend update?
  │  └─ Cek: Redux store, Vuex store, atau component state
  │
  └─ Form reset / success message show?
     └─ Untuk konfirmasi user bahwa submit berhasil
```

**2. Backend: Menerima Request & Validasi**
```
□ Endpoint menerima request?
  └─ Log di backend: console.log(req.body)
  
□ Validasi input dilakukan?
  └─ Cek: Semua field required ada?
  └─ Format tanggal benar?
  └─ User ID sesuai?
  
□ Error handling ada?
  └─ Jika validation error → Return 400 + error detail
  └─ Jika DB error → Return 500 + error log
```

**3. Backend: Insert ke Database**
```sql
□ Cek apakah data masuk ke database:

-- Query untuk cek izin yang baru disubmit
SELECT * FROM izin 
WHERE user_id = {karyawan_id} 
ORDER BY created_at DESC 
LIMIT 5;

-- Query untuk cek cuti yang baru disubmit
SELECT * FROM cuti 
WHERE user_id = {karyawan_id} 
ORDER BY created_at DESC 
LIMIT 5;

-- Jika data ada di DB, berarti insert berhasil ✓
-- Jika tidak ada, berarti error di backend
```

**4. Backend: Query di HR Dashboard**
```
□ Saat HR buka dashboard, endpoint apa yang dipanggil?
  └─ GET /api/hr/izin/list
  └─ GET /api/hr/cuti/list
  
□ Query di database benar?
  ```sql
  -- Query untuk HR melihat izin pending
  SELECT 
    i.id, i.user_id, i.tanggal_mulai, i.tanggal_akhir,
    i.alasan, i.status, i.created_at,
    u.nama, u.email
  FROM izin i
  JOIN users u ON i.user_id = u.id
  WHERE i.status = 'pending'
  ORDER BY i.created_at DESC;
  
  -- Apakah query returns data?
  -- Jika ya, masalahnya di frontend HR
  -- Jika tidak, masalahnya di query atau database
  ```
```

**5. Frontend HR: Fetch & Display Data**
```
□ Component HR mount → useEffect trigger?
  └─ Cek: useEffect dependency array
  
□ API call ke /api/hr/izin/list atau /api/hr/cuti/list?
  └─ Cek: Network tab untuk verify request
  
□ Response data diterima?
  └─ Cek: Console untuk response payload
  
□ State updated dengan response data?
  └─ Cek: console.log(state) setelah setState
  
□ Component re-render dengan data baru?
  └─ Cek: DOM elements actually updated?
```

#### 🔧 Solusi Debugging - Step by Step

**Step 1: Verifikasi Data Masuk Database**
```bash
# Login ke database
mysql -u root -p your_database

# Query untuk check izin
SELECT * FROM izin WHERE created_at > DATE_SUB(NOW(), INTERVAL 1 HOUR);

# Query untuk check cuti
SELECT * FROM cuti WHERE created_at > DATE_SUB(NOW(), INTERVAL 1 HOUR);

# Jika ada data → Database OK, lanjut ke step 2
# Jika tidak ada data → Error di backend, debug backend
```

**Step 2: Test API Endpoint HR Dashboard**
```bash
# Gunakan curl atau Postman untuk test endpoint

# Test GET /api/hr/izin/list
curl -X GET http://localhost:3000/api/hr/izin/list \
  -H "Authorization: Bearer YOUR_HR_TOKEN" \
  -H "Content-Type: application/json"

# Expected response:
{
  "success": true,
  "data": [
    {
      "id": 1,
      "karyawan_nama": "John Doe",
      "status": "pending",
      ...
    }
  ]
}

# Jika response OK tapi empty data → Check database query
# Jika response error → Check backend code
```

**Step 3: Check Frontend API Call**
```javascript
// components/hr/IzinDashboard.jsx
import { useEffect, useState } from 'react';

const IzinDashboard = () => {
  const [izinList, setIzinList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('IzinDashboard mounted, fetching data...');
    
    const fetchData = async () => {
      try {
        const response = await fetch('/api/hr/izin/list', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        
        console.log('Response status:', response.status);
        const data = await response.json();
        console.log('Response data:', data);
        
        if (data.success) {
          setIzinList(data.data);
          console.log('Data set to state:', data.data);
        }
      } catch (error) {
        console.error('Error fetching izin:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []); // Run once on mount

  return (
    <div>
      <h2>Dashboard Izin</h2>
      {loading && <p>Loading...</p>}
      {!loading && izinList.length === 0 && <p>No data</p>}
      {!loading && izinList.length > 0 && (
        <table>
          {/* render izinList */}
        </table>
      )}
    </div>
  );
};
```

**Step 4: Implementasi Real-Time Sync (Optional tapi Recommended)**

Jika Anda ingin data update real-time tanpa refresh:

```javascript
// Opsi A: Polling (Simple)
const [izinList, setIzinList] = useState([]);

useEffect(() => {
  const fetchData = async () => {
    const response = await fetch('/api/hr/izin/list');
    const data = await response.json();
    setIzinList(data.data);
  };

  // Fetch immediately
  fetchData();

  // Then poll every 10 seconds
  const interval = setInterval(fetchData, 10000);

  return () => clearInterval(interval);
}, []);


// Opsi B: WebSocket (Better, requires backend support)
useEffect(() => {
  const ws = new WebSocket('ws://localhost:3000/ws/hr');

  ws.onmessage = (event) => {
    const { type, data } = JSON.parse(event.data);
    if (type === 'izin_created' || type === 'izin_updated') {
      // Update local state
      setIzinList(prev => [data, ...prev]);
    }
  };

  return () => ws.close();
}, []);


// Opsi C: Server-Sent Events (Medium complexity)
useEffect(() => {
  const eventSource = new EventSource('/api/hr/izin/stream');

  eventSource.onmessage = (event) => {
    const newIzin = JSON.parse(event.data);
    setIzinList(prev => [newIzin, ...prev]);
  };

  return () => eventSource.close();
}, []);
```

#### 📋 Checklist Common Issues & Solusi

| Issue | Symptom | Solution |
|-------|---------|----------|
| Data masuk DB tapi tidak muncul di HR | Submit ✓, Refresh ✓, Reload ✗ | Cek API endpoint query di backend |
| Data tidak masuk database | Frontend error 500 | Debug backend: validasi, DB connection |
| API endpoint tidak ada | Frontend error 404 | Pastikan route terdaftar di backend |
| Token expired | Frontend error 401 | Refresh token atau re-login |
| Database query returns empty | API returns empty data array | Cek WHERE clause di SQL query |
| Frontend shows old data | Data update tapi UI tidak refresh | Call setState/dispatch after API response |
| CORS error | Request blocked di browser | Setup CORS di backend: `app.use(cors())` |

---

## 📝 Panduan Debugging Sistematis

### Workflow Debugging

```
1. IDENTIFY (Identifikasi masalah)
   ├─ Apa gejalanya?
   ├─ Kapan terjadi?
   ├─ Konsisten atau random?
   └─ Siapa yang affected? (Karyawan/HR/semua)

2. ISOLATE (Isolasi asal masalah)
   ├─ Frontend issue atau Backend?
   ├─ Database issue atau API?
   ├─ Network issue atau Logic?
   └─ Check: Browser DevTools, Server logs, Database query

3. REPRODUCE (Reproduksi error)
   ├─ Buat step-by-step untuk reproduce
   ├─ Test berulang kali
   ├─ Cek apakah reproducible di device lain
   └─ Document: exact steps dan expected vs actual result

4. DEBUG (Debug sistematis)
   ├─ Tambah console.log() di kritical points
   ├─ Cek Browser DevTools:
   │  └─ Console (errors?), Network (requests OK?), Storage (data stored?)
   ├─ Cek Server logs
   ├─ Cek Database dengan manual queries
   └─ Trace: request → API → Database → response

5. FIX (Perbaiki)
   ├─ Implement solusi
   ├─ Test dengan case yang sama
   ├─ Test edge cases
   └─ Test dengan role lain (Karyawan/HR)

6. VERIFY (Verifikasi)
   ├─ Pastikan tidak ada side effects
   ├─ Test full workflow end-to-end
   ├─ Test regression
   └─ Deploy ke staging, test ulang
```

### Tools untuk Debugging

**Frontend:**
- Chrome DevTools (F12)
- VS Code Debugger
- Console.log() statements
- Network tab untuk monitor requests

**Backend:**
- Server logs (console, file logging)
- Postman / Insomnia untuk test API
- Database client (MySQL Workbench, phpMyAdmin)

**Database:**
- SQL queries untuk verify data
- Indexes untuk performance
- Explain plan untuk query optimization

---

## ✅ Checklist Testing & Deployment

### Testing Checklist Sebelum Deploy

```
BEFORE DEPLOYMENT:

Fitur Karyawan:
□ Absensi check-in/check-out → Data tersimpan di database
□ Pengajuan izin → Form submit, data di database, HR bisa lihat
□ Pengajuan cuti → Form submit, data di database, HR bisa lihat (FIX ERROR #1)
□ Lihat penggajian → Data tampil, status akurat
□ Update profil → Data terupdate, data terverifikasi

Fitur HR:
□ Lihat absensi karyawan → Data lengkap, filter works
□ Approve/reject izin → Status berubah, riwayat tercatat (ADD FEATURE #2)
□ Approve/reject cuti → Status berubah, riwayat tercatat (ADD FEATURE #3)
□ Update status penggajian → Status terupdate, tanggal pembayaran tercatat (ADD FEATURE #4)
□ Dashboard sync → Data update real-time atau setelah refresh (FIX ERROR #5)

Security:
□ Auth token verified setiap request
□ Role-based access control working
□ SQL injection protection
□ XSS protection (input sanitization)

Performance:
□ Page load < 3 detik
□ API response < 1 detik
□ Database queries optimized (check EXPLAIN)

Browser Compatibility:
□ Chrome latest
□ Firefox latest
□ Safari latest
□ Edge latest
```

### Deployment Checklist

```
DURING DEPLOYMENT:

1. Backup Database
   □ mysqldump atau backup tool
   
2. Run Database Migrations
   □ CREATE TABLE cuti_history (untuk ERROR #3)
   □ ALTER TABLE izin ADD COLUMN (untuk ERROR #2)
   □ ALTER TABLE cuti ADD COLUMN (untuk ERROR #3)
   □ ALTER TABLE penggajian ADD COLUMN (untuk ERROR #4)
   
3. Deploy Backend
   □ Pull latest code
   □ npm install (jika ada new dependencies)
   □ Test API endpoints di staging
   □ Deploy ke production
   
4. Deploy Frontend
   □ Build optimized bundle
   □ Deploy ke CDN atau server
   
5. Smoke Test
   □ Test critical flows di production
   □ Monitor logs untuk errors
   □ Monitor database performance
   
6. Notify Users
   □ Send notification tentang update/maintenance
```

---

## 📞 Support & Escalation

Jika menemukan issue yang tidak terpecahkan:

1. **Dokumentasikan dengan detail:**
   - Screenshot/video error
   - Exact steps to reproduce
   - Browser/device info
   - Time when error occurred
   - User role (Karyawan/HR)

2. **Check logs:**
   - Browser console errors
   - Server application logs
   - Database error logs
   - Network request/response

3. **Escalate jika perlu:**
   - Database Administrator (untuk DB issues)
   - Backend Developer (untuk API issues)
   - DevOps (untuk infrastructure issues)

---

**End of Documentation**

