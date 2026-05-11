import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Users, FileText, Calendar, Clock, Bell, TrendingUp, TrendingDown, Wallet } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import Card from '../../components/Card';
import api from '../../services/api';
import Theme from '../../constants/theme';

export default function HRDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const [izins, setIzins]             = useState<any[]>([]);
  const [cutis, setCutis]             = useState<any[]>([]);
  const [absensis, setAbsensis]       = useState<any[]>([]);
  const [penggajians, setPenggajians] = useState<any[]>([]);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [i, c, a, p] = await Promise.all([
          api.getIzins(), api.getCutis(), api.getAbsensis(), api.getPenggajians(),
        ]);
        setIzins(i); setCutis(c); setAbsensis(a); setPenggajians(p);
      } catch (_) {}
      finally { setLoading(false); }
    })();
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const pendingIzin  = izins.filter(i => i.status === 'Pending').length;
  const pendingCuti  = cutis.filter(c => c.status === 'Pending').length;
  const hadirHariIni = absensis.filter((a: any) => a.tanggal === today && a.status_kehadiran !== 'Alpha').length;

  // Unique employee count from all data
  const totalKaryawan = new Set([...izins, ...penggajians].map((x: any) => x.user_id)).size;

  const kpiData = [
    { label: 'Total Karyawan', value: totalKaryawan || 4, icon: Users,    bg: Theme.infoBg,    color: Theme.primary, trend: '+2', up: true },
    { label: 'Izin Pending',   value: pendingIzin,        icon: FileText, bg: Theme.warningBg, color: Theme.warning, trend: String(pendingIzin), up: false },
    { label: 'Cuti Pending',   value: pendingCuti,        icon: Calendar, bg: Theme.successBg, color: Theme.success, trend: String(pendingCuti), up: true },
    { label: 'Hadir Hari Ini', value: hadirHariIni,       icon: Clock,    bg: '#F3E5F5',       color: '#9C27B0',     trend: `${hadirHariIni}/${totalKaryawan || 4}`, up: true },
  ];

  const todayStr = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.date}>{todayStr}</Text>
            <Text style={styles.greeting}>Selamat Datang, {user?.nama?.split(' ')[0]}! 👋</Text>
            <Text style={styles.role}>HR Manager • Nexa Corporation</Text>
          </View>
          <View style={styles.notifBtn}><Bell size={20} color={Theme.white} /></View>
        </View>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color={Theme.primary} style={{ marginTop: 40 }} />
        ) : (
          <>
            {/* KPI Grid */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Ringkasan Hari Ini</Text>
              <View style={styles.kpiGrid}>
                {kpiData.map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <Card key={kpi.label} style={styles.kpiCard} padding={14}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
                        <View style={[styles.kpiIcon, { backgroundColor: kpi.bg }]}>
                          <Icon size={18} color={kpi.color} />
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                          {kpi.up
                            ? <TrendingUp  size={12} color={Theme.success} />
                            : <TrendingDown size={12} color={Theme.danger} />
                          }
                          <Text style={{ fontSize: 11, color: kpi.up ? Theme.success : Theme.danger, fontWeight: '600' }}>
                            {kpi.trend}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.kpiValue}>{kpi.value}</Text>
                      <Text style={styles.kpiLabel}>{kpi.label}</Text>
                    </Card>
                  );
                })}
              </View>
            </View>

            {/* Pending Actions */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Perlu Tindakan</Text>
              <View style={{ gap: 10 }}>
                <Pressable
                  onPress={() => router.push('/(hr)/approval-izin' as any)}
                  style={[styles.actionCard, { backgroundColor: '#FFF8E1', borderColor: '#FFE082' }]}
                >
                  <View style={[styles.actionIcon, { backgroundColor: Theme.warningBg }]}>
                    <FileText size={18} color={Theme.warning} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.actionTitle}>{pendingIzin} Izin Pending</Text>
                    <Text style={styles.actionSub}>Menunggu persetujuan Anda</Text>
                  </View>
                  <Text style={{ fontSize: 12, color: Theme.warning, fontWeight: '600' }}>Review →</Text>
                </Pressable>

                <Pressable
                  onPress={() => router.push('/(hr)/approval-cuti' as any)}
                  style={[styles.actionCard, { backgroundColor: '#E8F5E9', borderColor: '#A5D6A7' }]}
                >
                  <View style={[styles.actionIcon, { backgroundColor: Theme.successBg }]}>
                    <Calendar size={18} color={Theme.success} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.actionTitle}>{pendingCuti} Cuti Pending</Text>
                    <Text style={styles.actionSub}>Menunggu persetujuan Anda</Text>
                  </View>
                  <Text style={{ fontSize: 12, color: Theme.success, fontWeight: '600' }}>Review →</Text>
                </Pressable>
              </View>
            </View>

            {/* Recent Salary */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Status Penggajian Terbaru</Text>
                <Pressable onPress={() => router.push('/(hr)/penggajian' as any)}>
                  <Text style={styles.seeAll}>Lihat Semua</Text>
                </Pressable>
              </View>
              <View style={{ gap: 8 }}>
                {penggajians.slice(0, 4).map((item: any) => (
                  <Card key={item.id} padding={14}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <View style={styles.salaryAvatar}>
                        <Text style={styles.salaryAvatarText}>
                          {item.user?.nama?.charAt(0) ?? '?'}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 13, fontWeight: '600', color: Theme.textPrimary }}>
                          {item.user?.nama ?? `User #${item.user_id}`}
                        </Text>
                        <Text style={{ fontSize: 11, color: Theme.textMuted }}>
                          {item.user?.departemen ?? '—'} • Rp {Number(item.nominal_gaji).toLocaleString('id-ID')}
                        </Text>
                      </View>
                      <StatusBadge status={item.status_penggajian} />
                    </View>
                  </Card>
                ))}
              </View>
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
    backgroundColor: Theme.primaryDeep,
    paddingTop: 52,
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  headerTop:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  date:        { fontSize: 12, color: 'rgba(255,255,255,0.6)' },
  greeting:    { fontSize: 20, fontWeight: '700', color: Theme.white, marginTop: 2 },
  role:        { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  notifBtn:    { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  scroll:      { flex: 1 },
  section:     { paddingHorizontal: 16, marginTop: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: Theme.textPrimary, marginBottom: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  seeAll:      { fontSize: 12, color: Theme.primary, fontWeight: '500' },
  kpiGrid:     { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kpiCard:     { width: '47%' },
  kpiIcon:     { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  kpiValue:    { fontSize: 26, fontWeight: '700', color: Theme.textPrimary, lineHeight: 32, marginTop: 2 },
  kpiLabel:    { fontSize: 11, color: Theme.textMuted, marginTop: 2 },
  actionCard:  { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 14, borderWidth: 1, gap: 12 },
  actionIcon:  { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  actionTitle: { fontSize: 13, fontWeight: '600', color: Theme.textPrimary },
  actionSub:   { fontSize: 11, color: Theme.textMuted },
  salaryAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: Theme.infoBg, alignItems: 'center', justifyContent: 'center' },
  salaryAvatarText: { fontSize: 14, fontWeight: '700', color: Theme.primary },
});
