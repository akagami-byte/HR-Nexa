import { Tabs, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { LayoutDashboard, FileCheck, CalendarCheck, Wallet, BarChart2, User } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import Theme from '../../constants/theme';

export default function HRLayout() {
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
          backgroundColor: Theme.primaryDeep,
          borderTopColor: 'rgba(255,255,255,0.1)',
          height: 64,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 8,
        },
        tabBarActiveTintColor: Theme.white,
        tabBarInactiveTintColor: 'rgba(255,255,255,0.45)',
        tabBarLabelStyle: { fontSize: 9, fontWeight: '600' },
        tabBarIconStyle: { marginTop: 4 },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{ title: 'Dashboard', tabBarIcon: ({ color }) => <LayoutDashboard size={20} color={color} /> }}
      />
      <Tabs.Screen
        name="approval-izin"
        options={{ title: 'Izin', tabBarIcon: ({ color }) => <FileCheck size={20} color={color} /> }}
      />
      <Tabs.Screen
        name="approval-cuti"
        options={{ title: 'Cuti', tabBarIcon: ({ color }) => <CalendarCheck size={20} color={color} /> }}
      />
      <Tabs.Screen
        name="penggajian"
        options={{ title: 'Gaji', tabBarIcon: ({ color }) => <Wallet size={20} color={color} /> }}
      />
      <Tabs.Screen
        name="monitoring"
        options={{ title: 'Monitor', tabBarIcon: ({ color }) => <BarChart2 size={20} color={color} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profil', tabBarIcon: ({ color }) => <User size={20} color={color} /> }}
      />
    </Tabs>
  );
}
