import React, { useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Building2, User, Shield, ChevronRight } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import Theme from '../constants/theme';

export default function RoleSelectScreen() {
  const router  = useRouter();
  const { user, isLoading, isAuthenticated } = useAuth();

  // Auto-redirect if already authenticated
  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      if (user.role?.toLowerCase() === 'hr') {
        router.replace('/(hr)/dashboard' as any);
      } else {
        router.replace('/(karyawan)/dashboard' as any);
      }
    }
  }, [isLoading, isAuthenticated, user]);

  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={Theme.white} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Top Section */}
      <View style={styles.topSection}>
        {/* Logo */}
        <View style={styles.logoBox}>
          <Building2 size={40} color={Theme.white} />
        </View>

        <Text style={styles.appName}>Nexa ERP</Text>
        <Text style={styles.subtitle}>HR Management System</Text>

        <View style={styles.versionBadge}>
          <Text style={styles.versionText}>v2.4.1</Text>
        </View>

        {/* Role Cards */}
        <View style={styles.cardSection}>
          <Text style={styles.cardHint}>Pilih peran Anda untuk masuk</Text>

          {/* Karyawan */}
          <Pressable
            style={({ pressed }) => [styles.roleCard, pressed && { opacity: 0.92 }]}
            onPress={() => router.push('/login?role=karyawan' as any)}
          >
            <View style={[styles.roleIcon, { backgroundColor: '#E3F2FD' }]}>
              <User size={24} color={Theme.primary} />
            </View>
            <View style={styles.roleInfo}>
              <Text style={styles.roleTitle}>Karyawan</Text>
              <Text style={styles.roleDesc}>Absensi, Izin, Cuti & Penggajian</Text>
            </View>
            <ChevronRight size={20} color={Theme.textMuted} />
          </Pressable>

          {/* HR */}
          <Pressable
            style={({ pressed }) => [styles.roleCard, pressed && { opacity: 0.92 }]}
            onPress={() => router.push('/login?role=hr' as any)}
          >
            <View style={[styles.roleIcon, { backgroundColor: '#E8F5E9' }]}>
              <Shield size={24} color={Theme.success} />
            </View>
            <View style={styles.roleInfo}>
              <Text style={styles.roleTitle}>HR Manager</Text>
              <Text style={styles.roleDesc}>Approval, Penggajian & Monitoring</Text>
            </View>
            <ChevronRight size={20} color={Theme.textMuted} />
          </Pressable>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>© 2026 Nexa ERP. All rights reserved.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.primary,
    // gradient simulation via layered background
  },
  topSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
  },
  logoBox: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  appName: {
    fontSize: 28,
    fontWeight: '700',
    color: Theme.white,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 8,
  },
  versionBadge: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 40,
  },
  versionText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
  },
  cardSection: {
    width: '100%',
    gap: 12,
  },
  cardHint: {
    textAlign: 'center',
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 4,
  },
  roleCard: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  roleIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleInfo: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Theme.textPrimary,
  },
  roleDesc: {
    fontSize: 12,
    color: Theme.textSecondary,
    marginTop: 2,
  },
  footer: {
    paddingBottom: 36,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.4)',
  },
});
