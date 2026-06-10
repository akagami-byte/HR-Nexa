import { Tabs, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Home, QrCode, FileText, Calendar, Wallet, User } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import Theme from '../../constants/theme';

export default function KaryawanLayout() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/');
    }
  }, [isLoading, isAuthenticated]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Theme.white,
          borderTopColor: Theme.separator,
          height: 64,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
          elevation: 8,
        },
        tabBarActiveTintColor: Theme.primary,
        tabBarInactiveTintColor: Theme.textMuted,
        tabBarLabelStyle: { fontSize: 9, fontWeight: '600' },
        tabBarIconStyle: { marginTop: 4 },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{ title: 'Beranda', tabBarIcon: ({ color }) => <Home size={20} color={color} /> }}
      />
      <Tabs.Screen
        name="absensi"
        options={{ title: 'Absensi', tabBarIcon: ({ color }) => <QrCode size={20} color={color} /> }}
      />
      <Tabs.Screen
        name="izin"
        options={{ title: 'Izin', tabBarIcon: ({ color }) => <FileText size={20} color={color} /> }}
      />
      <Tabs.Screen
        name="cuti"
        options={{ title: 'Cuti', tabBarIcon: ({ color }) => <Calendar size={20} color={color} /> }}
      />
      <Tabs.Screen
        name="penggajian"
        options={{ title: 'Penggajian', tabBarIcon: ({ color }) => <Wallet size={20} color={color} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profil', tabBarIcon: ({ color }) => <User size={20} color={color} /> }}
      />
    </Tabs>
  );
}
