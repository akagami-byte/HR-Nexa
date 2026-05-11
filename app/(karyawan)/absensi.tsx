import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator, Pressable, Alert,
} from 'react-native';
import { QrCode, Clock, CheckCircle2, XCircle } from 'lucide-react-native';
import FilterChips from '../../components/FilterChips';
import StatusBadge from '../../components/StatusBadge';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { Modal } from '../../components/Modal';
import api from '../../services/api';
import Theme from '../../constants/theme';

const filterOptions = ['Semua', 'Hadir', 'Terlambat', 'Alpha'];

export default function AbsensiScreen() {
  const [absensis, setAbsensis]   = useState<any[]>([]);
  const [filter, setFilter]       = useState('Semua');
  const [loading, setLoading]     = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);
  const [success, setSuccess]     = useState(false);
  const [todayRecord, setTodayRecord] = useState<any | null>(null);

  const today = new Date().toISOString().split('T')[0];

  const loadAbsensis = async () => {
    setLoading(true);
    try {
      const data = await api.getAbsensis();
      setAbsensis(data);
      setTodayRecord(data.find((a: any) => a.tanggal === today) ?? null);
    } catch (_) {}
    finally { setLoading(false); }
  };

  useEffect(() => { loadAbsensis(); }, []);

  const filteredList = filter === 'Semua'
    ? absensis
    : absensis.filter((a: any) => a.status_kehadiran === filter);

  const handleCheckIn = async () => {
    setCheckingIn(true);
    try {
      const now = new Date();
      const jam  = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const status = now.getHours() >= 9 ? 'Terlambat' : 'Hadir';
      await api.createAbsensi({ tanggal: today, jam_masuk: jam, status_kehadiran: status });
      setSuccess(true);
      loadAbsensis();
    } catch (e: any) {
      Alert.alert('Gagal', api.getErrorMessage(e));
    } finally {
      setCheckingIn(false);
    }
  };

  const handleCheckOut = async () => {
    if (!todayRecord) return;
    setCheckingIn(true);
    try {
      const now = new Date();
      const jam  = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      await api.updateAbsensi(todayRecord.id, { jam_pulang: jam });
      loadAbsensis();
      Alert.alert('Berhasil', `Check-out tercatat: ${jam}`);
    } catch (e: any) {
      Alert.alert('Gagal', api.getErrorMessage(e));
    } finally {
      setCheckingIn(false);
    }
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Absensi</Text>
        <Text style={styles.headerSubtitle}>Catat kehadiran Anda hari ini</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Today Status Card */}
        <Card style={styles.todayCard} padding={20}>
          <View style={styles.todayTop}>
            <View style={styles.qrIcon}>
              <QrCode size={32} color={Theme.primary} />
            </View>
            <View>
              <Text style={styles.todayLabel}>Status Hari Ini</Text>
              <Text style={styles.todayDate}>{today}</Text>
              {todayRecord
                ? <StatusBadge status={todayRecord.status_kehadiran} size="md" />
                : <StatusBadge status="Belum Diproses" size="md" />
              }
            </View>
          </View>

          {todayRecord && (
            <View style={styles.timeRow}>
              <View style={styles.timeBox}>
                <Clock size={14} color={Theme.success} />
                <Text style={styles.timeLabel}>Check-in</Text>
                <Text style={styles.timeValue}>{todayRecord.jam_masuk}</Text>
              </View>
              <View style={styles.timeBox}>
                <Clock size={14} color={Theme.textMuted} />
                <Text style={styles.timeLabel}>Check-out</Text>
                <Text style={styles.timeValue}>{todayRecord.jam_pulang ?? '—'}</Text>
              </View>
            </View>
          )}

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
            {!todayRecord ? (
              <Button label="Check-In Sekarang" onPress={handleCheckIn}
                loading={checkingIn} style={{ flex: 1 }} />
            ) : !todayRecord.jam_pulang ? (
              <Button label="Check-Out Sekarang" onPress={handleCheckOut}
                loading={checkingIn} variant="success" style={{ flex: 1 }} />
            ) : (
              <View style={styles.doneRow}>
                <CheckCircle2 size={20} color={Theme.success} />
                <Text style={styles.doneText}>Absensi selesai hari ini</Text>
              </View>
            )}
          </View>
        </Card>

        {/* History */}
        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>Riwayat Absensi</Text>
          <FilterChips options={filterOptions} selected={filter} onChange={setFilter} />

          {loading ? (
            <ActivityIndicator color={Theme.primary} style={{ marginTop: 20 }} />
          ) : filteredList.length === 0 ? (
            <Text style={styles.emptyText}>Tidak ada data absensi.</Text>
          ) : (
            <View style={{ gap: 8, marginTop: 12 }}>
              {filteredList.map((item: any) => (
                <Card key={item.id} padding={14}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <View>
                      <Text style={styles.absensiDate}>{item.tanggal}</Text>
                      <Text style={styles.absensiTime}>
                        Masuk: {item.jam_masuk}{item.jam_pulang ? ` | Pulang: ${item.jam_pulang}` : ''}
                      </Text>
                    </View>
                    <StatusBadge status={item.status_kehadiran} />
                  </View>
                </Card>
              ))}
            </View>
          )}
        </View>
        <View style={{ height: 24 }} />
      </ScrollView>

      <Modal isOpen={success} onClose={() => setSuccess(false)} title="Check-In Berhasil!"
        footer={<Button label="OK" onPress={() => setSuccess(false)} style={{ flex: 1 }} />}>
        <View style={{ alignItems: 'center', paddingVertical: 16 }}>
          <View style={styles.successIcon}><CheckCircle2 size={36} color={Theme.success} /></View>
          <Text style={styles.successTitle}>Kehadiran Tercatat!</Text>
          <Text style={styles.successDesc}>Check-in Anda telah berhasil disimpan.</Text>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Theme.bg },
  header: { backgroundColor: Theme.primary, paddingTop: 52, paddingHorizontal: 16, paddingBottom: 20 },
  headerTitle:    { color: Theme.white, fontSize: 22, fontWeight: '700' },
  headerSubtitle: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 2 },
  scroll: { flex: 1, padding: 16 },
  todayCard: { marginBottom: 20 },
  todayTop: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 12 },
  qrIcon: { width: 56, height: 56, borderRadius: 14, backgroundColor: Theme.infoBg, alignItems: 'center', justifyContent: 'center' },
  todayLabel: { fontSize: 12, color: Theme.textMuted, fontWeight: '500' },
  todayDate:  { fontSize: 14, fontWeight: '700', color: Theme.textPrimary, marginBottom: 4 },
  timeRow:    { flexDirection: 'row', gap: 12 },
  timeBox:    { flex: 1, backgroundColor: Theme.bg, borderRadius: 10, padding: 10, alignItems: 'center', gap: 4 },
  timeLabel:  { fontSize: 11, color: Theme.textMuted },
  timeValue:  { fontSize: 15, fontWeight: '700', color: Theme.textPrimary },
  doneRow:    { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center', backgroundColor: Theme.successBg, padding: 12, borderRadius: 12 },
  doneText:   { fontSize: 14, fontWeight: '600', color: Theme.success },
  historySection: { gap: 12 },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: Theme.textPrimary, marginBottom: 8 },
  absensiDate:  { fontSize: 13, fontWeight: '600', color: Theme.textPrimary },
  absensiTime:  { fontSize: 11, color: Theme.textMuted, marginTop: 2 },
  emptyText:    { fontSize: 13, color: Theme.textMuted, textAlign: 'center', marginTop: 20 },
  successIcon:  { width: 64, height: 64, borderRadius: 32, backgroundColor: Theme.successBg, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  successTitle: { fontSize: 16, fontWeight: '600', color: Theme.textPrimary, marginBottom: 6 },
  successDesc:  { fontSize: 13, color: Theme.textSecondary, textAlign: 'center' },
});
