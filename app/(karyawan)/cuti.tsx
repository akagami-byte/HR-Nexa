import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { CheckCircle2, Calendar } from 'lucide-react-native';
import { FormField, SelectField, Input } from '../../components/FormField';
import { Modal } from '../../components/Modal';
import FilterChips from '../../components/FilterChips';
import StatusBadge from '../../components/StatusBadge';
import InfoRow from '../../components/InfoRow';
import Button from '../../components/Button';
import Card from '../../components/Card';
import api from '../../services/api';
import Theme from '../../constants/theme';

const jenisCutiOptions = [
  { label: 'Cuti Tahunan', value: 'Cuti Tahunan' },
  { label: 'Cuti Menikah', value: 'Cuti Menikah' },
  { label: 'Cuti Sakit',   value: 'Cuti Sakit' },
  { label: 'Cuti Lainnya', value: 'Cuti Lainnya' },
];

const filterOptions = ['Semua', 'Pending', 'Approved', 'Rejected'];

export default function CutiScreen() {
  const [activeTab, setActiveTab] = useState<'form' | 'riwayat'>('form');
  const [filter, setFilter]       = useState('Semua');
  const [cutiList, setCutiList]   = useState<any[]>([]);
  const [loading, setLoading]     = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess]     = useState(false);
  const [selectedItem, setSelectedItem] = useState<any | null>(null);

  const [jenis, setJenis]           = useState('');
  const [mulai, setMulai]           = useState('');
  const [selesai, setSelesai]       = useState('');

  const jumlahHari = (() => {
    if (!mulai || !selesai) return 0;
    const d1 = new Date(mulai), d2 = new Date(selesai);
    const diff = Math.ceil((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return diff > 0 ? diff : 0;
  })();

  const loadCutis = async () => {
    setLoading(true);
    try { setCutiList(await api.getCutis()); } catch (_) {}
    finally { setLoading(false); }
  };

  useEffect(() => { loadCutis(); }, []);

  const filteredList = filter === 'Semua' ? cutiList : cutiList.filter((c: any) => c.status === filter);
  const canSubmit    = jenis && mulai && selesai && jumlahHari > 0;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      // Log untuk debugging payload request
      console.log('[CUTI][SUBMIT] payload:', {
        jenis_cuti: jenis,
        tanggal_mulai: mulai,
        tanggal_selesai: selesai,
        jumlah_hari: jumlahHari,
      });

      await api.createCuti({
        jenis_cuti: jenis,
        tanggal_mulai: mulai,
        tanggal_selesai: selesai,
        jumlah_hari: jumlahHari,
      });

      setJenis('');
      setMulai('');
      setSelesai('');
      setSuccess(true);

      // Fetch ulang setelah submit agar data masuk riwayat
      await loadCutis();
    } catch (e: any) {
      console.log('[CUTI][SUBMIT] error:', e);
      Alert.alert('Gagal', api.getErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };


  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Pengajuan Cuti</Text>
        <Text style={styles.headerSubtitle}>Ajukan atau lihat riwayat cuti Anda</Text>
        <View style={styles.tabBar}>
          {(['form', 'riwayat'] as const).map((tab) => (
            <Pressable key={tab} onPress={() => setActiveTab(tab)}
              style={[styles.tab, activeTab === tab && styles.tabActive]}>
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab === 'form' ? 'Buat Pengajuan' : 'Riwayat'}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {activeTab === 'form' ? (
          <View style={styles.formSection}>
            <FormField label="Jenis Cuti" required>
              <SelectField value={jenis} onChange={setJenis} options={jenisCutiOptions} placeholder="Pilih jenis cuti..." />
            </FormField>

            <FormField label="Tanggal Mulai" required>
              <Input value={mulai} onChangeText={setMulai} placeholder="YYYY-MM-DD" keyboardType="numeric" />
            </FormField>

            <FormField label="Tanggal Selesai" required>
              <Input value={selesai} onChangeText={setSelesai} placeholder="YYYY-MM-DD" keyboardType="numeric" />
            </FormField>

            {jumlahHari > 0 && (
              <View style={styles.durationBadge}>
                <Calendar size={14} color={Theme.primary} />
                <Text style={styles.durationText}>Durasi: {jumlahHari} hari</Text>
              </View>
            )}

            <Button label="Ajukan Cuti" onPress={handleSubmit}
              disabled={!canSubmit || submitting} loading={submitting} style={{ marginTop: 8 }} />
          </View>
        ) : (
          <View style={styles.listSection}>
            <FilterChips options={filterOptions} selected={filter} onChange={setFilter} />
            {loading ? <ActivityIndicator color={Theme.primary} style={{ marginTop: 32 }} />
              : filteredList.length === 0 ? (
                <View style={styles.empty}>
                  <Calendar size={48} color={Theme.border} />
                  <Text style={styles.emptyTitle}>Belum ada pengajuan cuti</Text>
                </View>
              ) : (
                <View style={{ gap: 10, marginTop: 12 }}>
                  {filteredList.map((item: any) => (
                    <Pressable key={item.id} onPress={() => setSelectedItem(item)}>
                      <Card style={{ backgroundColor: '#E8F5E9' }} padding={14}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                          <Text style={{ fontSize: 14, fontWeight: '600', color: Theme.textPrimary }}>{item.jenis_cuti}</Text>
                          <StatusBadge status={item.status} />
                        </View>
                        <Text style={{ fontSize: 12, color: Theme.textSecondary }}>
                          📅 {item.tanggal_mulai} → {item.tanggal_selesai}
                        </Text>
                        <Text style={{ fontSize: 11, color: Theme.textMuted, marginTop: 4 }}>
                          {item.jumlah_hari} hari
                        </Text>
                      </Card>
                    </Pressable>
                  ))}
                </View>
              )}
          </View>
        )}
        <View style={{ height: 24 }} />
      </ScrollView>

      <Modal isOpen={success} onClose={() => setSuccess(false)} title="Berhasil!"
        footer={<Button label="Lihat Riwayat" onPress={() => { setSuccess(false); setActiveTab('riwayat'); }} style={{ flex: 1 }} />}>
        <View style={{ alignItems: 'center', paddingVertical: 16 }}>
          <View style={styles.successIcon}><CheckCircle2 size={36} color={Theme.success} /></View>
          <Text style={styles.successTitle}>Cuti Berhasil Diajukan!</Text>
          <Text style={styles.successDesc}>Pengajuan cuti Anda sedang diproses oleh HR.</Text>
        </View>
      </Modal>

      <Modal isOpen={!!selectedItem} onClose={() => setSelectedItem(null)} title="Detail Pengajuan Cuti"
        footer={<Button label="Tutup" variant="secondary" onPress={() => setSelectedItem(null)} style={{ flex: 1 }} />}>
        {selectedItem && (
          <View>
            <InfoRow label="Jenis Cuti"     value={selectedItem.jenis_cuti} />
            <InfoRow label="Tanggal Mulai"  value={selectedItem.tanggal_mulai} />
            <InfoRow label="Tanggal Selesai" value={selectedItem.tanggal_selesai} />
            <InfoRow label="Jumlah Hari"    value={`${selectedItem.jumlah_hari} hari`} />
            <InfoRow label="Status"         value={<StatusBadge status={selectedItem.status} size="md" />} noBorder />
            {selectedItem.alasan_reject && (
              <View style={styles.rejectBox}>
                <Text style={styles.rejectLabel}>✗ Alasan Penolakan</Text>
                <Text style={styles.rejectText}>{selectedItem.alasan_reject}</Text>
              </View>
            )}
          </View>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: Theme.bg },
  header:  { backgroundColor: Theme.primary, paddingTop: 52, paddingHorizontal: 16, paddingBottom: 8 },
  headerTitle: { color: Theme.white, fontSize: 22, fontWeight: '700' },
  headerSubtitle: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 2 },
  tabBar:  { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 12, padding: 4, marginTop: 12, marginBottom: 8 },
  tab:     { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  tabActive: { backgroundColor: Theme.white },
  tabText:   { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.7)' },
  tabTextActive: { color: Theme.primary },
  scroll: { flex: 1 },
  formSection: { padding: 16, gap: 14 },
  listSection: { padding: 16 },
  durationBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Theme.infoBg, padding: 10, borderRadius: 10 },
  durationText:  { fontSize: 13, fontWeight: '600', color: Theme.primary },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 15, fontWeight: '600', color: Theme.textPrimary, marginTop: 12 },
  successIcon:   { width: 64, height: 64, borderRadius: 32, backgroundColor: Theme.successBg, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  successTitle:  { fontSize: 16, fontWeight: '600', color: Theme.textPrimary, marginBottom: 6 },
  successDesc:   { fontSize: 13, color: Theme.textSecondary, textAlign: 'center' },
  rejectBox:  { marginTop: 12, padding: 12, borderRadius: 10, backgroundColor: Theme.dangerBg, borderWidth: 1, borderColor: '#FFCDD2' },
  rejectLabel: { fontSize: 12, fontWeight: '600', color: Theme.danger, marginBottom: 4 },
  rejectText:  { fontSize: 13, color: '#C62828', lineHeight: 20 },
});
