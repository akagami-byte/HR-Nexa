import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Alert } from 'react-native';
import { User, Mail, Building2, LogOut } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/Card';
import InfoRow from '../../components/InfoRow';
import Button from '../../components/Button';
import Theme from '../../constants/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Konfirmasi Logout', 'Apakah Anda yakin ingin keluar?', [
      { text: 'Batal',  style: 'cancel' },
      {
        text: 'Logout', style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/');
        },
      },
    ]);
  };

  const initials = user?.nama
    ? user.nama.split(' ').map((n: string) => n[0]).slice(0, 2).join('')
    : 'U';

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.avatarLarge}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{user?.nama}</Text>
        <Text style={styles.role}>{user?.role?.toLowerCase() === 'hr' ? 'HR Manager' : 'Karyawan'}</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Informasi Pribadi</Text>
          <InfoRow label="NIP"        value={user?.nip ?? '—'} />
          <InfoRow label="Email"      value={user?.email ?? '—'} />
          <InfoRow label="Departemen" value={user?.departemen ?? '—'} />
          <InfoRow label="Divisi"     value={user?.divisi ?? '—'} noBorder />
        </Card>

        <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
          <Button label="Logout" variant="danger" onPress={handleLogout} />
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Theme.bg },
  header: {
    backgroundColor: Theme.primary,
    paddingTop: 52,
    paddingBottom: 32,
    alignItems: 'center',
  },
  avatarLarge: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: { fontSize: 28, fontWeight: '800', color: Theme.white },
  name:       { fontSize: 20, fontWeight: '700', color: Theme.white },
  role:       { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  scroll:   { flex: 1, padding: 16 },
  section:  { marginBottom: 16 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: Theme.textMuted, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
});
