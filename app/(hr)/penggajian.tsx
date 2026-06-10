import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Alert, ActivityIndicator, TextInput } from 'react-native';
import { Wallet } from 'lucide-react-native';
import FilterChips from '../../components/FilterChips';
import StatusBadge from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';
import InfoRow from '../../components/InfoRow';
import { FormField, SelectField } from '../../components/FormField';
import Button from '../../components/Button';
import Card from '../../components/Card';
import api from '../../services/api';
import Theme from '../../constants/theme';

const filterOptions = ['Semua', 'Belum Diproses', 'Diproses', 'Sudah Dibayar'];

const statusOptions = [
  { label: 'Belum Diproses', value: 'Belum Diproses' },
  { label: 'Diproses',       value: 'Diproses' },
  { label: 'Sudah Dibayar',  value: 'Sudah Dibayar' },
];

export default function HRPenggajianScreen() {
  const [penggajians, setPenggajians] = useState<any[]>([]);
  const [filter, setFilter]           = useState('Semua');
  const [loading, setLoading]         = useState(false);
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [editNominal, setEditNominal] = useState('');
  const [editStatus, setEditStatus]   = useState('');
  const [saving, setSaving]           = useState(false);

  const loadData = async () => {
    setLoading(true);
    try { setPenggajians(await api.getPenggajians()); } catch (_) {}
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const filteredList = filter === 'Semua'
    ? penggajians
    : penggajians.filter((p: any) => p.status_penggajian === filter);

  const openEdit = (item: any) => {
    setSelectedItem(item);
    setEditNominal(String(item.nominal_gaji));
    setEditStatus(item.status_penggajian);
  };

  const handleSave = async () => {
    if (!selectedItem) return;
    setSaving(true);
    try {
      await api.updatePenggajian(selectedItem.id, {
        nominal_gaji: parseFloat(editNominal),
        status_penggajian: editStatus,
      });
      setSelectedItem(null);
      loadData();
    } catch (e: any) {
      Alert.alert('Gagal', api.getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const formatRupiah = (n: number) => `Rp ${Number(n).toLocaleString('id-ID')}`;

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Management Penggajian</Text>
        <Text style={styles.headerSubtitle}>Kelola gaji karyawan</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.filterRow}>
          <FilterChips options={filterOptions} selected={filter} onChange={setFilter} />
        </View>

        {loading ? (
          <ActivityIndicator color={Theme.primary} style={{ marginTop: 32 }} />
        ) : filteredList.length === 0 ? (
          <View style={styles.empty}>
            <Wallet size={48} color={Theme.border} />
            <Text style={styles.emptyTitle}>Tidak ada data</Text>
          </View>
        ) : (
          <View style={{ gap: 10, padding: 16, paddingTop: 8 }}>
            {filteredList.map((item: any) => (
              <Pressable key={item.id} onPress={() => openEdit(item)}>
                <Card padding={14}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>
                        {item.user?.nama?.charAt(0) ?? '?'}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemName}>{item.user?.nama ?? `User #${item.user_id}`}</Text>
                      <Text style={styles.itemDept}>{item.user?.departemen ?? '—'} • {item.periode}</Text>
                      <Text style={styles.itemNominal}>{formatRupiah(item.nominal_gaji)}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 6 }}>
                      <StatusBadge status={item.status_penggajian} />
                      <Text style={styles.editHint}>Edit →</Text>
                    </View>
                  </View>
                </Card>
              </Pressable>
            ))}
          </View>
        )}
        <View style={{ height: 24 }} />
      </ScrollView>

      {/* Edit Modal */}
      <Modal
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        title="Edit Penggajian"
        footer={
          <View style={{ flex: 1, gap: 8 }}>
            <Button label="Batal" variant="secondary" onPress={() => setSelectedItem(null)} />
            <Button label="Simpan" onPress={handleSave} loading={saving} disabled={saving} />
          </View>
        }
      >
        {selectedItem && (
          <View style={{ gap: 12 }}>
            <InfoRow label="Karyawan"     value={selectedItem.user?.nama ?? `User #${selectedItem.user_id}`} />
            <InfoRow label="Departemen"   value={selectedItem.user?.departemen ?? '—'} />
            <InfoRow label="Periode"      value={selectedItem.periode} />
            <InfoRow label="Bank"         value={selectedItem.bank} />
            <InfoRow label="No. Rekening" value={selectedItem.nomor_rekening} />

            <View style={{ gap: 6 }}>
              <Text style={{ fontSize: 12, fontWeight: '600', color: Theme.textPrimary }}>Nominal Gaji</Text>
              <TextInput
                value={editNominal}
                onChangeText={setEditNominal}
                keyboardType="numeric"
                style={styles.nominalInput}
                placeholderTextColor={Theme.textMuted}
              />
            </View>

            <FormField label="Status Penggajian">
              <SelectField
                value={editStatus}
                onChange={setEditStatus}
                options={statusOptions}
              />
            </FormField>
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
  avatar:     { width: 40, height: 40, borderRadius: 20, backgroundColor: Theme.infoBg, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 16, fontWeight: '700', color: Theme.primary },
  itemName:   { fontSize: 14, fontWeight: '600', color: Theme.textPrimary },
  itemDept:   { fontSize: 11, color: Theme.textMuted, marginTop: 1 },
  itemNominal: { fontSize: 13, fontWeight: '700', color: Theme.primaryDeep, marginTop: 2 },
  editHint:   { fontSize: 11, color: Theme.primary, fontWeight: '500' },
  nominalInput: {
    height: 44, backgroundColor: Theme.inputBg,
    borderWidth: 1, borderColor: Theme.border,
    borderRadius: 12, paddingHorizontal: 12,
    fontSize: 14, color: Theme.textPrimary,
  },
});
