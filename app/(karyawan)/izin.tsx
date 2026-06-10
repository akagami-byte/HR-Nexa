import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, Pressable, StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import { CheckCircle2, FileText } from 'lucide-react-native';
import { FormField, SelectField, Textarea, Input } from '../../components/FormField';
import { Modal } from '../../components/Modal';
import FilterChips from '../../components/FilterChips';
import StatusBadge from '../../components/StatusBadge';
import InfoRow from '../../components/InfoRow';
import Button from '../../components/Button';
import Card from '../../components/Card';
import api from '../../services/api';
import Theme from '../../constants/theme';

const jenisOptions = [
  { label: 'Sakit',             value: 'Sakit' },
  { label: 'Keperluan Pribadi', value: 'Keperluan Pribadi' },
  { label: 'Telat',             value: 'Telat' },
  { label: 'Izin Beberapa Jam', value: 'Izin Beberapa Jam' },
];

const filterOptions = ['Semua', 'Pending', 'Approved', 'Rejected'];

export default function IzinScreen() {
  const [activeTab, setActiveTab] = useState<'form' | 'riwayat'>('form');
  const [filter, setFilter]       = useState('Semua');
  const [izinList, setIzinList]   = useState<any[]>([]);
  const [loading, setLoading]     = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess]     = useState(false);
  const [selectedItem, setSelectedItem] = useState<any | null>(null);

  // Form state
  const [jenis, setJenis]         = useState('');
  const [tanggal, setTanggal]     = useState('');
  const [keperluan, setKeperluan] = useState('');

  const loadIzins = async () => {
    setLoading(true);
    try {
      const data = await api.getIzins();
      setIzinList(data);
    } catch (_) {}
    finally { setLoading(false); }
  };

  useEffect(() => { loadIzins(); }, []);

  const filteredList = filter === 'Semua' ? izinList : izinList.filter((i: any) => i.status === filter);
  const canSubmit    = jenis && tanggal && keperluan;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      await api.createIzin({ jenis_izin: jenis, tanggal_izin: tanggal, keperluan });
      setJenis(''); setTanggal(''); setKeperluan('');
      setSuccess(true);
      loadIzins();
    } catch (e: any) {
      Alert.alert('Gagal', api.getErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Pengajuan Izin</Text>
        <Text style={styles.headerSubtitle}>Ajukan atau lihat riwayat izin Anda</Text>

        {/* Tabs */}
        <View style={styles.tabBar}>
          {(['form', 'riwayat'] as const).map((tab) => (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab === 'form' ? 'Buat Pengajuan' : 'Riwayat'}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Content */}
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {activeTab === 'form' ? (
          <View style={styles.formSection}>
            <FormField label="Jenis Izin" required>
              <SelectField
                value={jenis}
                onChange={setJenis}
                options={jenisOptions}
                placeholder="Pilih jenis izin..."
              />
            </FormField>

            <FormField label="Tanggal Izin" required>
              <Input
                value={tanggal}
                onChangeText={setTanggal}
                placeholder="YYYY-MM-DD (misal: 2026-06-01)"
                keyboardType="numeric"
              />
            </FormField>

            <FormField label="Keperluan" required>
              <Textarea
                value={keperluan}
                onChangeText={setKeperluan}
                placeholder="Masukkan keperluan izin..."
              />
            </FormField>

            <Button
              label="Ajukan Izin"
              onPress={handleSubmit}
              disabled={!canSubmit || submitting}
              loading={submitting}
              style={{ marginTop: 8 }}
            />
          </View>
        ) : (
          <View style={styles.listSection}>
            <FilterChips options={filterOptions} selected={filter} onChange={setFilter} />

            {loading ? (
              <ActivityIndicator color={Theme.primary} style={{ marginTop: 32 }} />
            ) : filteredList.length === 0 ? (
              <View style={styles.empty}>
                <FileText size={48} color={Theme.border} />
                <Text style={styles.emptyTitle}>Belum ada pengajuan izin</Text>
                <Text style={styles.emptySubtitle}>Status "{filter}" tidak ditemukan</Text>
              </View>
            ) : (
              <View style={{ gap: 10, marginTop: 12 }}>
                {filteredList.map((item: any) => (
                  <Pressable key={item.id} onPress={() => setSelectedItem(item)}>
                    <Card style={{ backgroundColor: '#E8F0FE' }} padding={14}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                        <Text style={{ fontSize: 14, fontWeight: '600', color: Theme.textPrimary }}>
                          {item.jenis_izin}
                        </Text>
                        <StatusBadge status={item.status} />
                      </View>
                      <Text style={{ fontSize: 12, color: Theme.textSecondary }}>📅 {item.tanggal_izin}</Text>
                      <Text numberOfLines={1} style={{ fontSize: 12, color: Theme.textMuted, marginTop: 4 }}>
                        {item.keperluan}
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

      {/* Success Modal */}
      <Modal isOpen={success} onClose={() => setSuccess(false)} title="Berhasil!"
        footer={
          <Button label="Lihat Riwayat" onPress={() => { setSuccess(false); setActiveTab('riwayat'); }} style={{ flex: 1 }} />
        }
      >
        <View style={{ alignItems: 'center', paddingVertical: 16 }}>
          <View style={styles.successIcon}>
            <CheckCircle2 size={36} color={Theme.success} />
          </View>
          <Text style={styles.successTitle}>Izin Berhasil Diajukan!</Text>
          <Text style={styles.successDesc}>
            Pengajuan Anda sedang diproses oleh HR. Anda akan mendapat notifikasi setelah disetujui.
          </Text>
        </View>
      </Modal>

      {/* Detail Modal */}
      <Modal
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        title="Detail Pengajuan Izin"
        footer={
          <Button label="Tutup" variant="secondary" onPress={() => setSelectedItem(null)} style={{ flex: 1 }} />
        }
      >
        {selectedItem && (
          <View>
            <InfoRow label="Jenis Izin" value={selectedItem.jenis_izin} />
            <InfoRow label="Tanggal"    value={selectedItem.tanggal_izin} />
            <InfoRow label="Status"     value={<StatusBadge status={selectedItem.status} size="md" />} />
            <View style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Theme.separator }}>
              <Text style={{ fontSize: 12, color: Theme.textMuted, marginBottom: 6 }}>Keperluan</Text>
              <Text style={{ fontSize: 14, color: Theme.textPrimary, lineHeight: 22 }}>{selectedItem.keperluan}</Text>
            </View>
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
  headerTitle:    { color: Theme.white, fontSize: 22, fontWeight: '700' },
  headerSubtitle: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 2 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    padding: 4,
    marginTop: 12,
    marginBottom: 8,
  },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  tabActive:     { backgroundColor: Theme.white },
  tabText:       { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.7)' },
  tabTextActive: { color: Theme.primary },
  scroll: { flex: 1 },
  formSection: { padding: 16, gap: 14 },
  listSection: { padding: 16 },
  empty:         { alignItems: 'center', paddingVertical: 60 },
  emptyTitle:    { fontSize: 15, fontWeight: '600', color: Theme.textPrimary, marginTop: 12 },
  emptySubtitle: { fontSize: 13, color: Theme.textMuted, marginTop: 4 },
  successIcon:   { width: 64, height: 64, borderRadius: 32, backgroundColor: Theme.successBg, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  successTitle:  { fontSize: 16, fontWeight: '600', color: Theme.textPrimary, marginBottom: 6 },
  successDesc:   { fontSize: 13, color: Theme.textSecondary, textAlign: 'center', lineHeight: 20 },
  rejectBox:     { marginTop: 12, padding: 12, borderRadius: 10, backgroundColor: Theme.dangerBg, borderWidth: 1, borderColor: '#FFCDD2' },
  rejectLabel:   { fontSize: 12, fontWeight: '600', color: Theme.danger, marginBottom: 4 },
  rejectText:    { fontSize: 13, color: '#C62828', lineHeight: 20 },
});
