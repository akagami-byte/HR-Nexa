import axios, { AxiosInstance } from 'axios';
import * as SecureStore from 'expo-secure-store';

// ===== KONFIGURASI KONEKSI DATABASE (via API) =====
// Database Laravel: MySQL 127.0.0.1:3306 (tubesiaev2)
// API Laravel:      http://192.168.1.6:8000/api
// Expo Client:      port 19000 / metro 8081

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://192.168.1.6:8000/api';
const TOKEN_KEY    = process.env.EXPO_PUBLIC_AUTH_TOKEN_KEY ?? 'app_auth_token';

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

    // Request interceptor: attach Bearer token
    this.api.interceptors.request.use(
      async (config) => {
        const token = await SecureStore.getItemAsync(TOKEN_KEY);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor: handle 401
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          await SecureStore.deleteItemAsync(TOKEN_KEY);
        }
        return Promise.reject(error);
      }
    );
  }

  // ===== AUTH =====
  async login(email: string, password: string) {
    const response = await this.api.post('/login', { email, password });
    const { token, user } = response.data;
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    return { token, user };
  }

  async logout() {
    try {
      await this.api.post('/logout');
    } catch (_) {}
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  }

  async getUser() {
    const response = await this.api.get('/user');
    return response.data;
  }

  async getToken(): Promise<string | null> {
    return SecureStore.getItemAsync(TOKEN_KEY);
  }

  // ===== IZIN =====
  async getIzins() {
    const r = await this.api.get('/izins');
    return r.data;
  }

  async getIzin(id: number) {
    const r = await this.api.get(`/izins/${id}`);
    return r.data;
  }

  async createIzin(data: { jenis_izin: string; tanggal_izin: string; keperluan: string }) {
    const r = await this.api.post('/izins', data);
    return r.data;
  }

  async updateIzin(id: number, data: Partial<{ jenis_izin: string; tanggal_izin: string; keperluan: string }>) {
    const r = await this.api.put(`/izins/${id}`, data);
    return r.data;
  }

  async approveIzin(id: number, status: 'Approved' | 'Rejected', alasan_reject?: string) {
    const r = await this.api.patch(`/izins/${id}/approve`, { status, alasan_reject });
    return r.data;
  }

  // ===== CUTI =====
  async getCutis() {
    const r = await this.api.get('/cutis');
    return r.data;
  }

  async getCuti(id: number) {
    const r = await this.api.get(`/cutis/${id}`);
    return r.data;
  }

  async createCuti(data: {
    jenis_cuti: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
    jumlah_hari: number;
  }) {
    const r = await this.api.post('/cutis', data);
    return r.data;
  }

  async updateCuti(id: number, data: any) {
    const r = await this.api.put(`/cutis/${id}`, data);
    return r.data;
  }

  async approveCuti(id: number, status: 'Approved' | 'Rejected', alasan_reject?: string) {
    const r = await this.api.patch(`/cutis/${id}/approve`, { status, alasan_reject });
    return r.data;
  }

  // ===== ABSENSI =====
  async getAbsensis(params?: { tanggal?: string; user_id?: number }) {
    const r = await this.api.get('/absensis', { params });
    return r.data;
  }

  async getAbsensi(id: number) {
    const r = await this.api.get(`/absensis/${id}`);
    return r.data;
  }

  async createAbsensi(data: {
    tanggal: string;
    jam_masuk: string;
    jam_pulang?: string;
    status_kehadiran: string;
  }) {
    const r = await this.api.post('/absensis', data);
    return r.data;
  }

  async updateAbsensi(id: number, data: Partial<{ jam_pulang: string; status_kehadiran: string }>) {
    const r = await this.api.put(`/absensis/${id}`, data);
    return r.data;
  }

  // ===== PENGGAJIAN =====
  async getPenggajians() {
    const r = await this.api.get('/penggajians');
    return r.data;
  }

  async getPenggajian(id: number) {
    const r = await this.api.get(`/penggajians/${id}`);
    return r.data;
  }

  async createPenggajian(data: any) {
    const r = await this.api.post('/penggajians', data);
    return r.data;
  }

  async updatePenggajian(id: number, data: Partial<{
    nomor_rekening: string;
    bank: string;
    nominal_gaji: number;
    status_penggajian: string;
    periode: string;
  }>) {
    const r = await this.api.put(`/penggajians/${id}`, data);
    return r.data;
  }

  // ===== ERROR HELPER =====
  getErrorMessage(error: any): string {
    if (error.response?.data?.message) return error.response.data.message;
    if (error.response?.data?.errors) {
      const errs = Object.values(error.response.data.errors) as string[][];
      return errs.flat().join(', ');
    }
    if (error.message) return error.message;
    return 'Terjadi kesalahan tak terduga';
  }
}

export default new ApiService();
