import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Alert, ActivityIndicator, TextInput } from 'react-native';
import { CalendarCheck } from 'lucide-react-native';
import FilterChips from '../../components/FilterChips';
import StatusBadge from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';
import InfoRow from '../../components/InfoRow';
import Button from '../../components/Button';
import Card from '../../components/Card';
import api from '../../services/api';
import Theme from '../../constants/theme';

const filterOptions = ['Semua', 'Pending', 'Approved', 'Rejected'];

export default function ApprovalCutiScreen() {
  const [cutiList, setCutiList]   = useState<any[]>([]);
  const [filter, setFilter]       = useState('Pending');
  const [loading, setLoading]     = useState(false);
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [alasan, setAlasan]       = useState('');
  const [processing, setProcessing] = useState(false);

  const loadCutis = async () => {
    setLoading(true);
    try { setCutiList(await api.getCutis()); } catch (_) {}
    finally { setLoading(false); }
  };

  useEffect(() => { loadCutis(); }, []);

  // Refetch setiap kali screen difokuskan agar sinkron dengan data baru dari karyawan
  useEffect(() => {
    // react-native-navigation fokus tidak tersedia di file ini; fallback aman adalah polling ringan.
    const interval = setInterval(() => {
      loadCutis();
    }, 8000);
    return () => clearInterval(interval);
  }, []);


  const filteredList = filter === 'Semua' ? cutiList : cutiList.filter((c: any) => c.status === filter);

  const handleApprove = async (status: 'Approved' | 'Rejected') => {
    if (!selectedItem) return;
    if (status === 'Rejected' && !alasan.trim()) {
      Alert.alert('Peringatan', 'Alasan penolakan wajib diisi.');
      return;
    }
    setProcessing(true);
    try {
      await api.approveCuti(selectedItem.id, status, status === 'Rejected' ? alasan : undefined);
      setSelectedItem(null);
      setAlasan('');
      loadCutis();
    } catch (e: any) {
      Alert.alert('Gagal', api.getErrorMessage(e));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Approval Cuti</Text>
        <Text style={styles.headerSubtitle}>
          {cutiList.filter(c => c.status === 'Pending').length} cuti menunggu persetujuan
        </Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.filterRow}>
          <FilterChips options={filterOptions} selected={filter} onChange={setFilter} />
        </View>

        {loading ? (
          <ActivityIndicator color={Theme.primary} style={{ marginTop: 32 }} />
        ) : filteredList.length === 0 ? (
          <View style={styles.empty}>
            <CalendarCheck size={48} color={Theme.border} />
            <Text style={styles.emptyTitle}>Tidak ada data</Text>
          </View>
        ) : (
          <View style={{ gap: 10, padding: 16, paddingTop: 8 }}>
            {filteredList.map((item: any) => (
              <Pressable key={item.id} onPress={() => { setSelectedItem(item); setAlasan(''); }}>
                <Card padding={14}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                    <Text style={styles.itemName}>{item.user?.nama ?? `User #${item.user_id}`}</Text>
                    <StatusBadge status={item.status} />
                  </View>
                  <Text style={styles.itemDetail}>{item.jenis_cuti}</Text>
                  <Text style={styles.itemDate}>📅 {item.tanggal_mulai} → {item.tanggal_selesai} ({item.jumlah_hari} hari)</Text>
                  {item.status === 'Pending' && (
                    <Text style={styles.tapHint}>Tap untuk review →</Text>
                  )}
                </Card>
              </Pressable>
            ))}
          </View>
        )}
        <View style={{ height: 24 }} />
      </ScrollView>

      <Modal
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        title="Detail Pengajuan Cuti"
        footer={selectedItem?.status === 'Pending' ? (
          <View style={{ flex: 1, gap: 8 }}>
            <Button label="Tolak" variant="danger" onPress={() => handleApprove('Rejected')}
              disabled={processing} loading={processing} />
            <Button label="Setujui" variant="success" onPress={() => handleApprove('Approved')}
              disabled={processing} loading={processing} />
          </View>
        ) : (
          <Button label="Tutup" variant="secondary" onPress={() => setSelectedItem(null)} style={{ flex: 1 }} />
        )}
      >
        {selectedItem && (
          <View>
            <InfoRow label="Karyawan"    value={selectedItem.user?.nama ?? `User #${selectedItem.user_id}`} />
            <InfoRow label="Jenis Cuti"  value={selectedItem.jenis_cuti} />
            <InfoRow label="Tgl Mulai"   value={selectedItem.tanggal_mulai} />
            <InfoRow label="Tgl Selesai" value={selectedItem.tanggal_selesai} />
            <InfoRow label="Durasi"      value={`${selectedItem.jumlah_hari} hari`} />
            <InfoRow label="Status"      value={<StatusBadge status={selectedItem.status} size="md" />} />

            {selectedItem.status === 'Pending' && (
              <View style={{ marginTop: 12 }}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: Theme.textPrimary, marginBottom: 6 }}>
                  Alasan Penolakan <Text style={{ color: Theme.danger }}>*</Text>
                </Text>
                <TextInput
                  value={alasan}
                  onChangeText={setAlasan}
                  placeholder="Isi jika menolak..."
                  placeholderTextColor={Theme.textMuted}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  style={styles.alasanInput}
                />
              </View>
            )}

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
  header:  { backgroundColor: Theme.primaryDeep, paddingTop: 52, paddingHorizontal: 16, paddingBottom: 20 },
  headerTitle:    { color: Theme.white, fontSize: 22, fontWeight: '700' },
  headerSubtitle: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 2 },
  scroll:    { flex: 1 },
  filterRow: { padding: 16, paddingBottom: 8 },
  empty:     { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 15, fontWeight: '600', color: Theme.textPrimary, marginTop: 12 },
  itemName:   { fontSize: 14, fontWeight: '600', color: Theme.textPrimary },
  itemDetail: { fontSize: 12, color: Theme.textSecondary, marginBottom: 2 },
  itemDate:   { fontSize: 12, color: Theme.textMuted },
  tapHint:    { fontSize: 11, color: Theme.primary, marginTop: 6, fontWeight: '500' },
  alasanInput: {
    backgroundColor: Theme.inputBg,
    borderWidth: 1, borderColor: Theme.border,
    borderRadius: 10, padding: 10,
    fontSize: 14, color: Theme.textPrimary, minHeight: 72,
  },
  rejectBox:  { marginTop: 12, padding: 12, borderRadius: 10, backgroundColor: Theme.dangerBg, borderWidth: 1, borderColor: '#FFCDD2' },
  rejectLabel: { fontSize: 12, fontWeight: '600', color: Theme.danger, marginBottom: 4 },
  rejectText:  { fontSize: 13, color: '#C62828', lineHeight: 20 },
});
