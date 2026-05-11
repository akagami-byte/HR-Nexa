# Migrasi HRNexa ERP ke React Native (Expo) - Implementation Plan v2.0

Migrasi aplikasi ERP HR dari platform web berbasis React ke platform mobile menggunakan React Native dengan Expo. Rencana ini mencakup pengaturan dependensi, konfigurasi navigasi bertingkat (Tab & Stack), konversi komponen antarmuka web ke native component, integrasi API Laravel, serta implementasi fitur sensor khusus ponsel seperti QR Scanner.

---

## BAGIAN 0: REQUIREMENTS & VERSION CHECK

### 0.1 Laravel Backend Requirements
**Current Stack:**
- PHP: ^8.0.2
- Laravel Framework: 9.52.21
- Database: MySQL 5.7+ (DB_HOST=127.0.0.1:3306)
- Auth: Session-based (perlu upgrade ke Sanctum untuk mobile API)

**Required Packages (Pastikan terinstall di /d/TelkomData/IAE/Tubes/project-erp-v2/project-erp):**
- `laravel/sanctum`: ^3.x (untuk token-based auth mobile)
- `guzzlehttp/guzzle`: ^7.x (untuk HTTP requests internal)
- `barryvdh/laravel-cors`: ^2.x (enable CORS untuk Expo client)
- `laravel/tinker`: (debugging helper)

**Verifikasi:**
```bash
cd /d/TelkomData/IAE/Tubes/project-erp-v2/project-erp
php artisan --version
php artisan tinker
# Pastikan Laravel 9.52.21 running tanpa error
```

### 0.2 React Native / Expo Requirements 
#### cek dulu baru install
**Current Stack:**
- Expo: ~54.0.33
- Node.js: 18.x atau 20.x (recommended)
- npm: 11.x
- React Native: 0.71+ (via Expo)

**Required Node Modules (Akan diinstall di D:\TelkomData\IAE\Tubes\Microservice\Trial-one-react\my-app):**
```json
{
  "expo": "~54.0.33",
  "expo-secure-store": "^12.x",
  "expo-camera": "^14.x",
  "expo-barcode-scanner": "^12.x",
  "lucide-react-native": "^0.x",
  "@react-native-community/datetimepicker": "^7.x",
  "react-native-modal-datetime-picker": "^14.x",
  "axios": "^1.x",
  "nativewind": "^4.x",
  "@shopify/react-native-skia": "^0.1.x",
  "expo-linear-gradient": "^12.x"
}
```

**Verifikasi:**
```bash
cd D:\TelkomData\IAE\Tubes\Microservice\Trial-one-react\my-app
node --version
npm --version
expo --version
# Pastikan semuanya installed dan no conflicting versions
```

---

## BAGIAN 1: KONFIGURASI LARAVEL API BACKEND

### 1.1 Migrate & Seed Database

**Target Database:**
- Host: 127.0.0.1
- Port: 3306
- Database: tubesiaev2
- Username: root
- Password: (kosong)

**Status Current:** Tabel sudah ada, seeders baru ada user

**Action Items:**
```bash
cd /d/TelkomData/IAE/Tubes/project-erp-v2/project-erp

# 1. Pastikan database connection di .env sudah benar
cat .env | grep DB_

# Expected output:
# DB_CONNECTION=mysql
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=tubesiaev2
# DB_USERNAME=root
# DB_PASSWORD=

# 2. Test koneksi
php artisan tinker
# Dalam tinker, coba: DB::connection()->getPdo() → should return PDO object

# 3. Verify migrations sudah jalan (lihat tabel di database)
php artisan migrate:status

# 4. Buat & jalankan seeders (BUAT BARU jika belum ada)
php artisan make:seeder UserSeeder
php artisan make:seeder IzinSeeder
php artisan make:seeder CutiSeeder
php artisan make:seeder PenggajianSeeder
php artisan make:seeder AbsensiSeeder

# 5. Seed data dummy
php artisan db:seed
```

### 1.2 Setup Laravel Sanctum untuk Mobile Authentication

**Current Status:** Session-based auth → Perlu upgrade ke Sanctum

**Action Items:**
```bash
cd /d/TelkomData/IAE/Tubes/project-erp-v2/project-erp

# 1. Install Sanctum
composer require laravel/sanctum

# 2. Publish config & migration
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
php artisan migrate

# 3. Update User Model (app/Models/User.php)
# Pastikan trait & middleware sudah ditambahkan:
# use Laravel\Sanctum\HasApiTokens;
# class User extends Authenticatable {
#     use HasApiTokens, ...
# }

# 4. Setup CORS di config/cors.php
# Pastikan allowed_origins include:
# - http://localhost:19000
# - http://192.168.1.6:19000
# - http://127.0.0.1:19000
```

### 1.3 Konfigurasi Environment Variables untuk Mobile Client

**Update .env di Laravel:**
```env
# Existing configs...
APP_URL=http://192.168.1.6:8000

# CORS Settings (add baru)
SANCTUM_STATEFUL_DOMAINS=192.168.1.6:8000,192.168.1.6:19000,localhost:19000

# API Endpoint (untuk reference di docs)
API_BASE_URL=http://192.168.1.6:8000/api
```

---

## BAGIAN 2: KONFIGURASI REACT NATIVE / EXPO CLIENT

### 2.1 Setup Koneksi Database (via API)

**File: D:\TelkomData\IAE\Tubes\Microservice\Trial-one-react\my-app\services\api.ts**

Buat file service API yang terhubung ke Laravel backend:

```typescript
import axios, { AxiosInstance } from 'axios';
import * as SecureStore from 'expo-secure-store';

// ===== KONFIGURASI KONEKSI DATABASE (via API) =====
// Database Laravel berjalan di: 127.0.0.1:3306 (MySQL)
// API Laravel exposed di: http://192.168.1.6:8000/api
// Expo Client akan request ke endpoint ini dengan token JWT/Sanctum

const API_BASE_URL = 'http://192.168.1.6:8000/api';
const TOKEN_KEY = 'app_auth_token';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    // Request interceptor: attach token ke setiap request
    this.api.interceptors.request.use(
      async (config) => {
        const token = await SecureStore.getItemAsync(TOKEN_KEY);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor: handle 401 (token expired)
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          await this.logout();
          // Redirect ke login screen
        }
        return Promise.reject(error);
      }
    );
  }

  // ===== AUTH ENDPOINTS =====
  async login(email: string, password: string) {
    const response = await this.api.post('/login', { email, password });
    const token = response.data.token;
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    return response.data;
  }

  async logout() {
    await this.api.post('/logout');
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  }

  async getUser() {
    const response = await this.api.get('/user');
    return response.data;
  }

  // ===== IZIN ENDPOINTS =====
  async getIzins() {
    const response = await this.api.get('/izins');
    return response.data;
  }

  async getIzin(id: number) {
    const response = await this.api.get(`/izins/${id}`);
    return response.data;
  }

  async createIzin(data: any) {
    const response = await this.api.post('/izins', data);
    return response.data;
  }

  async updateIzin(id: number, data: any) {
    const response = await this.api.put(`/izins/${id}`, data);
    return response.data;
  }

  // ===== CUTI ENDPOINTS =====
  async getCutis() {
    const response = await this.api.get('/cutis');
    return response.data;
  }

  async getCuti(id: number) {
    const response = await this.api.get(`/cutis/${id}`);
    return response.data;
  }

  async createCuti(data: any) {
    const response = await this.api.post('/cutis', data);
    return response.data;
  }

  async updateCuti(id: number, data: any) {
    const response = await this.api.put(`/cutis/${id}`, data);
    return response.data;
  }

  // ===== ABSENSI ENDPOINTS =====
  async getAbsensis() {
    const response = await this.api.get('/absensis');
    return response.data;
  }

  async getAbsensi(id: number) {
    const response = await this.api.get(`/absensis/${id}`);
    return response.data;
  }

  async createAbsensi(data: any) {
    const response = await this.api.post('/absensis', data);
    return response.data;
  }

  async updateAbsensi(id: number, data: any) {
    const response = await this.api.put(`/absensis/${id}`, data);
    return response.data;
  }

  // ===== PENGGAJIAN ENDPOINTS =====
  async getPenggajians() {
    const response = await this.api.get('/penggajians');
    return response.data;
  }

  async getPenggajian(id: number) {
    const response = await this.api.get(`/penggajians/${id}`);
    return response.data;
  }

  async updatePenggajian(id: number, data: any) {
    const response = await this.api.put(`/penggajians/${id}`, data);
    return response.data;
  }

  // ===== APPROVAL ENDPOINTS (HR ONLY) =====
  async approveIzin(id: number, status: 'Approved' | 'Rejected', alasan?: string) {
    const response = await this.api.patch(`/izins/${id}/approve`, { status, alasan_reject: alasan });
    return response.data;
  }

  async approveCuti(id: number, status: 'Approved' | 'Rejected', alasan?: string) {
    const response = await this.api.patch(`/cutis/${id}/approve`, { status, alasan_reject: alasan });
    return response.data;
  }

  // ===== ERROR HANDLING =====
  getErrorMessage(error: any): string {
    if (error.response?.data?.message) {
      return error.response.data.message;
    }
    if (error.message) {
      return error.message;
    }
    return 'Terjadi kesalahan tak terduga';
  }
}

export default new ApiService();
```

### 2.2 Setup Environment Variables di Expo

**File: D:\TelkomData\IAE\Tubes\Microservice\Trial-one-react\my-app\.env.local**

```env
# ===== DATABASE & API CONNECTION =====
# Laravel database berjalan di MySQL (127.0.0.1:3306)
# API endpoints exposed melalui Laravel di port 8000
# Client IP: 192.168.1.6 (ganti sesuai IP komputer Anda)

EXPO_PUBLIC_API_BASE_URL=http://192.168.1.6:8000/api
EXPO_PUBLIC_API_TIMEOUT=10000

# ===== SANCTUM CONFIGURATION =====
# Token disimpan secara secure di device storage (SecureStore)
# Token dikirim di setiap request sebagai Bearer token
EXPO_PUBLIC_AUTH_TOKEN_KEY=app_auth_token
EXPO_PUBLIC_SANCTUM_CSRF_COOKIE_NAME=XSRF-TOKEN

# ===== APP CONFIGURATION =====
EXPO_PUBLIC_APP_NAME=Nexa ERP
EXPO_PUBLIC_APP_VERSION=1.0.0
```

### 2.3 Verify Koneksi Awal

**Testing Connection (sebelum development):**

```bash
cd D:\TelkomData\IAE\Tubes\Microservice\Trial-one-react\my-app

# 1. Pastikan .env.local sudah dibuat
cat .env.local

# 2. Test ping ke Laravel API
curl -X GET http://192.168.1.6:8000/api/user \
  -H "Authorization: Bearer YOUR_TEST_TOKEN"
# Harusnya return error 401/403 (karena belum login), bukan connection error

# 3. Start Expo dev server
expo start --tunnel
# atau
npm start
```

---

## BAGIAN 3: ANALISIS LINGKUNGAN SAAT INI

**Project Structure:**
- Laravel Backend: `/d/TelkomData/IAE/Tubes/project-erp-v2/project-erp` (Port 8000)
- React Native Client: `D:\TelkomData\IAE\Tubes\Microservice\Trial-one-react\my-app` (Port 19000)
- MySQL Database: `127.0.0.1:3306` (tubesiaev2)
- Machine IP: `192.168.1.6` (untuk akses cross-device)

**Source Code Status:**
- Laravel: Migrations exist, tabel sudah created, minimal API endpoints (only /api/user)
- React Web: Existing UI di `sources-ui/app/` (karyawan & hr layouts)
- React Native: Basic Expo setup dengan NativeWind

**Metadata Design:** `erp-hr-design.md` (color palette, typography, navigation specs)

---

## BAGIAN 4: PROPOSED CHANGES & TASKS

### 4.1 Persiapan Dependensi (Pre-Execution)

#### Laravel Backend:
```bash
cd /d/TelkomData/IAE/Tubes/project-erp-v2/project-erp

# Install required packages
composer require laravel/sanctum barryvdh/laravel-cors

# Verify installation
composer show | grep -E "sanctum|cors"
```

#### React Native Client:
```bash
cd D:\TelkomData\IAE\Tubes\Microservice\Trial-one-react\my-app

# Install required dependencies
npm install expo-secure-store expo-camera expo-barcode-scanner lucide-react-native \
  @react-native-community/datetimepicker react-native-modal-datetime-picker \
  axios @shopify/react-native-skia expo-linear-gradient

# Verify package versions match
npm list expo expo-secure-store expo-camera
```

### 4.2 Database Connection & Migration

- `[ ]` Verify database koneksi di Laravel `.env` (DB_HOST=127.0.0.1:3306, DB_DATABASE=tubesiaev2)
- `[ ]` Run `php artisan migrate:status` untuk confirm tabel exist
- `[ ]` Create & run seeders untuk dummy data (UserSeeder, IzinSeeder, dll)
- `[ ]` Test database query via Tinker: `User::count()` should return > 0

### 4.3 Infrastruktur Dasar & Tema

- `[ ]` Create `constants/theme.ts` di Expo dengan color palette & typography dari design spec
- `[ ]` Configure NativeWind `tailwind.config.js` dengan custom color classes
- `[ ]` Setup `services/api.ts` dengan Axios interceptor & SecureStore untuk token management
- `[ ]` Setup `services/auth.ts` dengan helper functions (setToken, getToken, removeToken)

### 4.4 Laravel API Endpoints Development

**Status:** Minimal endpoints exist. Perlu dibuat:

- `[ ]` `POST /api/login` (email/password → token Sanctum)
- `[ ]` `POST /api/logout` (revoke token)
- `[ ]` `GET /api/user` (authenticated user data)
- `[ ]` `GET /api/izins` (list izin user)
- `[ ]` `POST /api/izins` (create izin)
- `[ ]` `PUT /api/izins/{id}` (update izin)
- `[ ]` `GET /api/cutis` (list cuti user)
- `[ ]` `POST /api/cutis` (create cuti)
- `[ ]` `PUT /api/cutis/{id}` (update cuti)
- `[ ]` `GET /api/absensis` (list absensi user)
- `[ ]` `POST /api/absensis` (create absensi + QR scan)
- `[ ]` `GET /api/penggajians` (list gaji user)
- `[ ]` `PUT /api/penggajians/{id}` (update gaji - HR only)
- `[ ]` `PATCH /api/izins/{id}/approve` (approve/reject izin - HR only)
- `[ ]` `PATCH /api/cutis/{id}/approve` (approve/reject cuti - HR only)

### 4.5.1 React Web Code Reference Structure

**Existing React Web components to migrate from** `sources-ui/app/components/`:
- `FormField.tsx` - Label + Input/Textarea/SelectField logic (convert field rendering to React Native)
- `Modal.tsx` - Modal wrapper with header, content, footer sections (convert to RN Modal)
- `StatusBadge.tsx` - Color status mapping logic (reuse color constants, apply to RN View)
- `FilterChips.tsx` - Horizontal chip selection (convert to ScrollView + Pressable)
- `InfoRow.tsx` - Label/value row layout (convert to View flexDirection row)
- `App.tsx` - Router setup (keep RouterProvider for web, will be replaced with Expo Router in RN)
- `routes.tsx` - Route structure (use as reference for Expo Router group structure)

**Existing page components** `sources-ui/app/pages/`:
- `RoleSelect.tsx` - Role selection screen logic (keep logic, convert UI)
- `karyawan/*` - Employee pages (Dashboard, Absensi, Izin, Cuti, Penggajian, Profile)
- `hr/*` - HR pages (Dashboard, ApprovalIzin, ApprovalCuti, ManagementPenggajian, MonitoringAbsensi, Profile)

**UI components used in pages** (to migrate):
- Lucide React icons → lucide-react-native equivalents
- React Router hooks (useNavigate, useLocation) → Expo Router hooks (useRouter, usePathname)
- className (Tailwind) → inline styles with design system colors
- Conditional rendering patterns → keep same (ternary, &&)

**Source file location:** `/d/TelkomData/IAE/Tubes/Microservice/Trial-one-react/my-app/sources-ui/app/components/`

- `[ ]` Migrate `FormField.tsx` → React Native wrapper (`components/FormField.tsx`)
  - Input: Convert to `TextInput` (React Native)
  - SelectField: Convert to native Picker (expo-picker or custom dropdown)
  - Textarea: Convert to `TextInput` with multiline prop
  - Label styling: Using inline styles with design system colors
  - Error state styling: Red border + error text below field

- `[ ]` Migrate `Modal.tsx` → React Native `Modal` component (`components/Modal.tsx`)
  - Use React Native `Modal` with transparent overlay
  - Header with close button (X icon from lucide-react-native)
  - Content area with scroll support (ScrollView)
  - Footer with sticky action buttons
  - ConfirmModal variant: same structure, just with confirm/cancel buttons

- `[ ]` Migrate `StatusBadge.tsx` → React Native view component (`components/StatusBadge.tsx`)
  - Create color mapping for all status types (Pending=orange, Approved=green, Rejected=red, etc)
  - Use inline styles with View + Text (no CSS classNames)
  - Support size variants (sm/md)
  - Border radius using borderRadius style property

- `[ ]` Migrate `FilterChips.tsx` → React Native FlatList component (`components/FilterChips.tsx`)
  - Horizontal ScrollView with FlatList for chip items
  - Pressable/TouchableOpacity for interactive chips
  - Active state: blue background, white text
  - Inactive state: gray background

- `[ ]` Migrate `InfoRow.tsx` → React Native simple component (`components/InfoRow.tsx`)
  - View with flexDirection row for label | value layout
  - Optional bottom border separator
  - Gray text for labels, navy blue for values

- `[ ]` Create `Button.tsx` wrapper → React Native Pressable (`components/Button.tsx`)
  - Primary button (blue background, white text)
  - Secondary button (outline style)
  - Danger button (red background)
  - Success button (green background)
  - States: default, pressed (scale), disabled

- `[ ]` Create helper component `Card.tsx` → View wrapper with styling (`components/Card.tsx`)
  - White background with shadow
  - Rounded corners
  - Padding 16px
  - Used for list items, info displays, etc

### 4.6 Penataan Route & Navigasi (Expo Router)

**Reference dari sources-ui/routes.tsx structure:**
- Root route has `<Outlet />` (equivalent to Expo route groups)
- 2 main groups: `/karyawan` dan `/hr`
- Each group has layout wrapper (KaryawanLayout, HRLayout) dengan Bottom Navigation

**Expo Router directory structure (to build):**
```
app/
├─ _layout.tsx (Root with Auth context & Theme provider)
├─ index.tsx (RoleSelect page - /karyawan vs /hr choice)
├─ (karyawan)/
│  ├─ _layout.tsx (KaryawanLayout dengan 5-tab bottom nav)
│  ├─ dashboard.tsx
│  ├─ absensi.tsx
│  ├─ izin.tsx
│  ├─ cuti.tsx
│  ├─ penggajian.tsx
│  └─ profile.tsx
└─ (hr)/
   ├─ _layout.tsx (HRLayout dengan 6-tab bottom nav)
   ├─ dashboard.tsx
   ├─ approval-izin.tsx
   ├─ approval-cuti.tsx
   ├─ penggajian.tsx
   ├─ monitoring.tsx
   └─ profile.tsx
```

**Tasks:**
- `[ ]` Setup root `app/_layout.tsx` dengan Auth context & theme provider
- `[ ]` Setup RoleSelect `app/index.tsx` (migrate dari sources-ui/RoleSelect.tsx)
- `[ ]` Create `app/(karyawan)/_layout.tsx` (Bottom Tabs: Home, Absensi, Izin, Cuti, Penggajian, Profile)
  - Use KaryawanLayout.tsx dari sources-ui as reference untuk tab structure
  - Implement bottom navigation dengan 5 tabs (lihat sources-ui/KaryawanLayout.tsx lines 9-17)
- `[ ]` Create `app/(hr)/_layout.tsx` (Bottom Tabs: Dashboard, Approval Izin, Approval Cuti, Penggajian, Monitoring, Profile)
  - Use HRLayout.tsx dari sources-ui as reference (lihat sources-ui/HRLayout.tsx lines 10-19)
  - Implement bottom navigation dengan 6 tabs
- `[ ]` Setup individual screen files per specification (migrate pages dari sources-ui/app/pages/)

### 4.7 Implementasi Spesifik Halaman & Logika

**Karyawan Screens:**
- `[ ]` Dashboard: Quick action cards, status hari ini, gaji bulan ini
- `[ ]` Absensi: QR scanner + manual check-in/out (using `expo-camera` & `expo-barcode-scanner`)
- `[ ]` Izin: Form input (jenis izin, tanggal, keperluan), history list dengan status badges
- `[ ]` Cuti: Form input (jenis cuti, tanggal mulai/selesai, auto-calculate durasi), history
- `[ ]` Penggajian: View only card dengan gradient, show nominal & status
- `[ ]` Profile: User info, settings, logout button

**HR Screens:**
- `[ ]` Dashboard: KPI metrics (total karyawan, pending approvals, absensi hari ini)
- `[ ]` Approval Izin: List dengan filter chips, detail modal, approve/reject buttons
- `[ ]` Approval Cuti: Same as Izin approval
- `[ ]` Penggajian: List of employees, edit nominal & status (CRUD operations)
- `[ ]` Monitoring Absensi: Date picker + filter (departemen, divisi, status), data table view
- `[ ]` Profile: Same as karyawan

---

## BAGIAN 5: VERIFICATION PLAN

### 5.1 Pre-Build Checks

- `[ ]` Verify Laravel API running: `curl http://192.168.1.6:8000/api/user` → 401 (expected)
- `[ ]` Verify database connected: `php artisan tinker` → `DB::connection()->getPdo()` → success
- `[ ]` Verify dependencies: `npm list` (no conflicting versions)
- `[ ]` Verify Expo ready: `expo --version` & `expo start`

### 5.2 Manual UI/UX Verification

- `[ ]` Render test login screen di Expo preview (iOS/Android)
- `[ ]` Verify bottom navigation tabs rendering correctly
- `[ ]` Verify form inputs (text, dropdown, date picker) working properly
- `[ ]` Verify modals appearing with correct styling (blue theme, rounded corners)

### 5.3 Integration Testing

- `[ ]` Login flow: Submit credentials → API call → token stored → redirect to dashboard
- `[ ]` Navigate between tabs: No lag, smooth transitions
- `[ ]` Form submission: Fill form → POST to API → success response → update UI
- `[ ]` QR Scanner: Request camera permission → open scanner → scan → create absensi record
- `[ ]` Approval flow: Open detail → fill alasan reject (mandatory) → PATCH approve/reject → update status

### 5.4 Database Verification

- `[ ]` Verify user login credentials exist in `users` table
- `[ ]` Verify submitted izin/cuti records saved to database
- `[ ]` Verify absensi records saved with correct timestamp & status
- `[ ]` Query database: `SELECT COUNT(*) FROM izins WHERE status='Approved'` → should increase after approval

---

## NETWORK TOPOLOGY (Quick Reference)

```
┌─────────────────────────────────────────────────────┐
│ Machine: 192.168.1.6                               │
│                                                      │
│ ┌──────────────────┐         ┌──────────────────┐  │
│ │ React Native     │         │ Laravel Backend  │  │
│ │ (Expo)           │         │                  │  │
│ │ Port 19000       │─────→   │ Port 8000        │  │
│ │ Tunnel: enabled  │ HTTP    │ /api/*           │  │
│ └──────────────────┘ req     └────────┬─────────┘  │
│                                       │            │
│                                       ↓            │
│                          ┌──────────────────────┐  │
│                          │ MySQL Database       │  │
│                          │ tubesiaev2           │  │
│                          │ 127.0.0.1:3306      │  │
│                          └──────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

---

## CATATAN PENTING

> [!IMPORTANT]
> **Session-based auth → Sanctum:** Laravel saat ini menggunakan session-based auth. Untuk mobile (Expo), harus pakai token-based auth (Sanctum). Perlu upgrade.

> [!IMPORTANT]
> **IP Address:** Gunakan `192.168.1.6` di semua konfigurasi API client, bukan `localhost` atau `127.0.0.1` (karena Expo running di device/simulator lain).

> [!IMPORTANT]
> **CORS Configuration:** Pastikan Laravel CORS config allow requests dari Expo client. Update `config/cors.php` & `config/sanctum.php`.

> [!IMPORTANT]
> **Token Storage:** Token disimpan di `expo-secure-store` (enkrippted), bukan localStorage.

> [!IMPORTANT]
> **QR Scanner:** Memerlukan camera permission. Testing harus di device/simulator nyata, bukan web preview.

---