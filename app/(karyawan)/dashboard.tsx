import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Bell, Clock, Wallet, QrCode, FileText, Calendar, ChevronRight } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import Card from '../../components/Card';
import api from '../../services/api';
import Theme from '../../constants/theme';

const quickActions = [
  { label: 'Absensi', icon: QrCode,    path: '/(karyawan)/absensi',    color: Theme.primary,  bg: Theme.infoBg },
  { label: 'Izin',    icon: FileText,  path: '/(karyawan)/izin',       color: Theme.warning,  bg: Theme.warningBg },
  { label: 'Cuti',    icon: Calendar,  path: '/(karyawan)/cuti',       color: Theme.success,  bg: Theme.successBg },
];

export default function KaryawanDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const [recentIzins, setRecentIzins]   = useState<any[]>([]);
  const [todayAbsensi, setTodayAbsensi] = useState<any | null>(null);
  const [penggajian, setPenggajian]     = useState<any | null>(null);
  const [loading, setLoading]           = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [izins, absensis, gajis] = await Promise.all([
          api.getIzins(),
          api.getAbsensis(),
          api.getPenggajians(),
        ]);
        setRecentIzins(izins.slice(0, 3));
        const today = new Date().toISOString().split('T')[0];
        setTodayAbsensi(absensis.find((a: any) => a.tanggal === today) ?? null);
        setPenggajian(gajis[0] ?? null);
      } catch (_) {}
      finally { setLoading(false); }
    })();
  }, []);

  const initials = user?.nama
    ? user.nama.split(' ').map((n: string) => n[0]).slice(0, 2).join('')
    : 'U';

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Selamat Datang 👋</Text>
            <Text style={styles.userName}>{user?.nama ?? '...'}</Text>
          </View>
          <View style={styles.notifBtn}>
            <Bell size={20} color={Theme.white} />
          </View>
        </View>

        {/* Info Card */}
        <Card style={styles.infoCard} padding={12}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View>
              <Text style={styles.infoName}>{user?.nama}</Text>
              <Text style={styles.infoNip}>NIP: {user?.nip} • {user?.departemen}</Text>
              <Text style={styles.infoDivisi}>{user?.divisi}</Text>
            </View>
          </View>
        </Card>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color={Theme.primary} style={{ marginTop: 40 }} />
        ) : (
          <>
            {/* Stats */}
            <View style={styles.statsRow}>
              <Card style={styles.statCard}>
                <View style={styles.statIcon}>
                  <Clock size={16} color={Theme.primary} />
                </View>
                <Text style={styles.statLabel}>Status Hari Ini</Text>
                <StatusBadge status={todayAbsensi?.status_kehadiran ?? 'Alpha'} size="md" />
                <Text style={styles.statSub}>
                  {todayAbsensi ? `Check-in: ${todayAbsensi.jam_masuk}` : 'Belum absen'}
                </Text>
              </Card>

              <Card style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: Theme.infoBg }]}>
                  <Wallet size={16} color={Theme.primary} />
                </View>
                <Text style={styles.statLabel}>Gaji Bulan Ini</Text>
                <StatusBadge status={penggajian?.status_penggajian ?? 'Belum Diproses'} size="md" />
                <Text style={styles.statSub}>{penggajian?.periode ?? '—'}</Text>
              </Card>
            </View>

            {/* Quick Actions */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Menu Cepat</Text>
              <View style={styles.actionsRow}>
                {quickActions.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Pressable
                      key={item.label}
                      onPress={() => router.push(item.path as any)}
                      style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.8 }]}
                    >
                      <View style={[styles.actionIcon, { backgroundColor: item.bg }]}>
                        <Icon size={24} color={item.color} />
                      </View>
                      <Text style={styles.actionLabel}>{item.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Recent Activity */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Aktivitas Terakhir</Text>
                <Pressable onPress={() => router.push('/(karyawan)/izin' as any)}>
                  <Text style={styles.seeAll}>Lihat Semua</Text>
                </Pressable>
              </View>

              {recentIzins.length === 0 ? (
                <Text style={styles.emptyText}>Belum ada aktivitas izin.</Text>
              ) : (
                <View style={{ gap: 8 }}>
                  {recentIzins.map((item: any) => (
                    <Card key={item.id} style={styles.activityCard} padding={12}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                        <View style={styles.activityIcon}>
                          <FileText size={16} color={Theme.primary} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.activityTitle}>{item.jenis_izin}</Text>
                          <Text style={styles.activitySub}>{item.tanggal_izin}</Text>
                        </View>
                        <StatusBadge status={item.status} />
                      </View>
                    </Card>
                  ))}
                </View>
              )}
            </View>

            <View style={{ height: 16 }} />
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Theme.bg },
  header: {
    paddingTop: 52,
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: Theme.primary,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  greeting: { fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  userName: { fontSize: 20, fontWeight: '700', color: Theme.white, marginTop: 2 },
  notifBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  infoCard: { backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 16 },
  avatar: {
    width: 48, height: 48, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: Theme.white, fontSize: 18, fontWeight: '700' },
  infoName:   { color: Theme.white, fontSize: 15, fontWeight: '600' },
  infoNip:    { color: 'rgba(255,255,255,0.7)', fontSize: 11, marginTop: 2 },
  infoDivisi: { color: 'rgba(255,255,255,0.6)', fontSize: 11, marginTop: 1 },
  scroll: { flex: 1 },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
  },
  statCard: { flex: 1, gap: 6 },
  statIcon: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: Theme.infoBg,
    alignItems: 'center', justifyContent: 'center',
  },
  statLabel: { fontSize: 11, color: Theme.textMuted, fontWeight: '500' },
  statSub:   { fontSize: 11, color: Theme.textMuted, marginTop: 4 },
  section: { paddingHorizontal: 16, marginBottom: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: Theme.textPrimary, marginBottom: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  seeAll: { fontSize: 12, color: Theme.primary, fontWeight: '500' },
  actionsRow: { flexDirection: 'row', gap: 12 },
  actionBtn: {
    flex: 1, alignItems: 'center', paddingVertical: 16,
    backgroundColor: Theme.white, borderRadius: 16,
    ...Theme.shadow.sm,
  },
  actionIcon: {
    width: 48, height: 48, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 8,
  },
  actionLabel: { fontSize: 12, fontWeight: '600', color: Theme.textPrimary },
  activityCard: {},
  activityIcon: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: Theme.infoBg,
    alignItems: 'center', justifyContent: 'center',
  },
  activityTitle: { fontSize: 13, fontWeight: '600', color: Theme.textPrimary },
  activitySub:   { fontSize: 11, color: Theme.textMuted, marginTop: 1 },
  emptyText: { fontSize: 13, color: Theme.textMuted, textAlign: 'center', marginTop: 8 },
});
