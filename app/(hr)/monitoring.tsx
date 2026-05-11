import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { BarChart2 } from 'lucide-react-native';
import FilterChips from '../../components/FilterChips';
import StatusBadge from '../../components/StatusBadge';
import { Input } from '../../components/FormField';
import Card from '../../components/Card';
import api from '../../services/api';
import Theme from '../../constants/theme';

const statusFilters = ['Semua', 'Hadir', 'Terlambat', 'Alpha', 'Pulang Cepat'];

export default function MonitoringAbsensiScreen() {
  const [absensis, setAbsensis] = useState<any[]>([]);
  const [filter, setFilter]     = useState('Semua');
  const [tanggal, setTanggal]   = useState('');
  const [loading, setLoading]   = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (tanggal) params.tanggal = tanggal;
      setAbsensis(await api.getAbsensis(params));
    } catch (_) {}
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [tanggal]);

  const filteredList = filter === 'Semua'
    ? absensis
    : absensis.filter((a: any) => a.status_kehadiran === filter);

  const summary = {
    hadir:       absensis.filter(a => a.status_kehadiran === 'Hadir').length,
    terlambat:   absensis.filter(a => a.status_kehadiran === 'Terlambat').length,
    alpha:       absensis.filter(a => a.status_kehadiran === 'Alpha').length,
    pulangCepat: absensis.filter(a => a.status_kehadiran === 'Pulang Cepat').length,
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Monitoring Absensi</Text>
        <Text style={styles.headerSubtitle}>Pantau kehadiran karyawan</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Date Filter */}
        <View style={styles.dateSection}>
          <Text style={styles.dateLabel}>Filter Tanggal</Text>
          <Input
            value={tanggal}
            onChangeText={setTanggal}
            placeholder="YYYY-MM-DD (kosong = semua)"
            keyboardType="numeric"
          />
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          {[
            { label: 'Hadir',       value: summary.hadir,       color: Theme.success, bg: Theme.successBg },
            { label: 'Terlambat',   value: summary.terlambat,   color: Theme.warning, bg: Theme.warningBg },
            { label: 'Alpha',       value: summary.alpha,       color: Theme.danger,  bg: Theme.dangerBg },
            { label: 'Pulang Cepat', value: summary.pulangCepat, color: Theme.primary, bg: Theme.infoBg },
          ].map((s) => (
            <Card key={s.label} style={styles.summaryCard} padding={10}>
              <Text style={[styles.summaryValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.summaryLabel}>{s.label}</Text>
            </Card>
          ))}
        </View>

        {/* Status Filter */}
        <View style={styles.filterRow}>
          <FilterChips options={statusFilters} selected={filter} onChange={setFilter} />
        </View>

        {loading ? (
          <ActivityIndicator color={Theme.primary} style={{ marginTop: 20 }} />
        ) : filteredList.length === 0 ? (
          <View style={styles.empty}>
            <BarChart2 size={48} color={Theme.border} />
            <Text style={styles.emptyTitle}>Tidak ada data absensi</Text>
          </View>
        ) : (
          <View style={{ gap: 8, paddingHorizontal: 16, paddingBottom: 24 }}>
            {filteredList.map((item: any) => (
              <Card key={item.id} padding={14}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {item.user?.nama?.charAt(0) ?? '?'}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName}>{item.user?.nama ?? `User #${item.user_id}`}</Text>
                    <Text style={styles.itemDept}>{item.user?.departemen ?? '—'}</Text>
                    <Text style={styles.itemTime}>
                      {item.tanggal} | Masuk: {item.jam_masuk}{item.jam_pulang ? ` | Pulang: ${item.jam_pulang}` : ''}
                    </Text>
                  </View>
                  <StatusBadge status={item.status_kehadiran} />
                </View>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: Theme.bg },
  header:  { backgroundColor: Theme.primaryDeep, paddingTop: 52, paddingHorizontal: 16, paddingBottom: 20 },
  headerTitle:    { color: Theme.white, fontSize: 22, fontWeight: '700' },
  headerSubtitle: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 2 },
  scroll:  { flex: 1 },
  dateSection: { padding: 16, paddingBottom: 8, gap: 6 },
  dateLabel:   { fontSize: 12, fontWeight: '600', color: Theme.textPrimary },
  summaryRow:  { flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginBottom: 8 },
  summaryCard: { flex: 1, alignItems: 'center' },
  summaryValue: { fontSize: 20, fontWeight: '800' },
  summaryLabel: { fontSize: 9, color: Theme.textMuted, marginTop: 2, textAlign: 'center' },
  filterRow: { paddingHorizontal: 16, marginBottom: 12 },
  empty:     { alignItems: 'center', paddingVertical: 40 },
  emptyTitle: { fontSize: 15, fontWeight: '600', color: Theme.textPrimary, marginTop: 12 },
  avatar:     { width: 36, height: 36, borderRadius: 18, backgroundColor: Theme.infoBg, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 14, fontWeight: '700', color: Theme.primary },
  itemName:  { fontSize: 13, fontWeight: '600', color: Theme.textPrimary },
  itemDept:  { fontSize: 11, color: Theme.textMuted },
  itemTime:  { fontSize: 11, color: Theme.textSecondary, marginTop: 2 },
});
