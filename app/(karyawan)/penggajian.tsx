import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { Wallet } from 'lucide-react-native';
import StatusBadge from '../../components/StatusBadge';
import InfoRow from '../../components/InfoRow';
import Card from '../../components/Card';
import api from '../../services/api';
import Theme from '../../constants/theme';

export default function PenggajianScreen() {
  const [penggajians, setPenggajians] = useState<any[]>([]);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    (async () => {
      try { setPenggajians(await api.getPenggajians()); } catch (_) {}
      finally { setLoading(false); }
    })();
  }, []);

  const formatRupiah = (n: number) =>
    `Rp ${Number(n).toLocaleString('id-ID')}`;

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Penggajian</Text>
        <Text style={styles.headerSubtitle}>Rincian gaji Anda</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator color={Theme.primary} style={{ marginTop: 40 }} />
        ) : penggajians.length === 0 ? (
          <View style={styles.empty}>
            <Wallet size={48} color={Theme.border} />
            <Text style={styles.emptyTitle}>Belum ada data gaji</Text>
          </View>
        ) : (
          <View style={{ gap: 14 }}>
            {penggajians.map((item: any) => (
              <Card key={item.id} style={styles.gajiCard} padding={20}>
                {/* Header gradient area */}
                <View style={styles.gajiHeader}>
                  <View style={styles.gajiIconBox}>
                    <Wallet size={24} color={Theme.white} />
                  </View>
                  <View>
                    <Text style={styles.gajiPeriode}>{item.periode}</Text>
                    <StatusBadge status={item.status_penggajian} size="md" />
                  </View>
                </View>

                <View style={styles.gajiNominal}>
                  <Text style={styles.gajiNominalLabel}>Nominal Gaji</Text>
                  <Text style={styles.gajiNominalValue}>{formatRupiah(item.nominal_gaji)}</Text>
                </View>

                <View style={styles.divider} />

                <InfoRow label="Bank"            value={item.bank} />
                <InfoRow label="No. Rekening"    value={item.nomor_rekening} />
                <InfoRow label="Status"          value={<StatusBadge status={item.status_penggajian} />} noBorder />
              </Card>
            ))}
          </View>
        )}
        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Theme.bg },
  header: { backgroundColor: Theme.primary, paddingTop: 52, paddingHorizontal: 16, paddingBottom: 20 },
  headerTitle:    { color: Theme.white, fontSize: 22, fontWeight: '700' },
  headerSubtitle: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 2 },
  scroll: { flex: 1, padding: 16 },
  empty:      { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 15, fontWeight: '600', color: Theme.textPrimary, marginTop: 12 },
  gajiCard: {},
  gajiHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  gajiIconBox: {
    width: 48, height: 48, borderRadius: 12,
    backgroundColor: Theme.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  gajiPeriode: { fontSize: 14, fontWeight: '700', color: Theme.textPrimary, marginBottom: 4 },
  gajiNominal: { backgroundColor: Theme.infoBg, borderRadius: 12, padding: 16, marginBottom: 14 },
  gajiNominalLabel: { fontSize: 11, color: Theme.textMuted, marginBottom: 4 },
  gajiNominalValue: { fontSize: 24, fontWeight: '800', color: Theme.primaryDeep },
  divider: { height: 1, backgroundColor: Theme.separator, marginBottom: 4 },
});
