import React, { useState } from 'react';
import {
  View, Text, TextInput, Pressable, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Mail, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import Theme from '../constants/theme';

export default function LoginScreen() {
  const router = useRouter();
  const { role } = useLocalSearchParams<{ role?: string }>();
  const { login } = useAuth();

  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [showPw, setShowPw]       = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');

  const isHR = role === 'hr';

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Email dan password wajib diisi.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await login(email.trim(), password);
      if (isHR) {
        router.replace('/(hr)/dashboard' as any);
      } else {
        router.replace('/(karyawan)/dashboard' as any);
      }
    } catch (e: any) {
      const msg = e.response?.data?.message ?? e.message ?? 'Login gagal.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // Pre-fill demo credentials
  const fillDemo = () => {
    if (isHR) {
      setEmail('hr@nexaerp.com');
    } else {
      setEmail('budi@nexaerp.com');
    }
    setPassword('password');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header gradient area */}
      <View style={[styles.header, { backgroundColor: isHR ? Theme.primaryDeep : Theme.primary }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={Theme.white} />
        </Pressable>
        <Text style={styles.headerRole}>{isHR ? 'HR Manager' : 'Karyawan'}</Text>
        <Text style={styles.headerTitle}>Masuk ke Akun Anda</Text>
        <Text style={styles.headerSubtitle}>Nexa ERP • HR Management System</Text>
      </View>

      {/* Form */}
      <View style={styles.form}>
        {/* Email */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Email</Text>
          <View style={styles.inputRow}>
            <Mail size={16} color={Theme.textMuted} style={{ marginRight: 8 }} />
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="contoh@email.com"
              placeholderTextColor={Theme.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
        </View>

        {/* Password */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Password</Text>
          <View style={styles.inputRow}>
            <Lock size={16} color={Theme.textMuted} style={{ marginRight: 8 }} />
            <TextInput
              style={[styles.input, { flex: 1 }]}
              value={password}
              onChangeText={setPassword}
              placeholder="Masukkan password"
              placeholderTextColor={Theme.textMuted}
              secureTextEntry={!showPw}
            />
            <Pressable onPress={() => setShowPw(!showPw)}>
              {showPw
                ? <EyeOff size={16} color={Theme.textMuted} />
                : <Eye size={16} color={Theme.textMuted} />
              }
            </Pressable>
          </View>
        </View>

        {/* Error */}
        {!!error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Login Button */}
        <Pressable
          onPress={handleLogin}
          disabled={loading}
          style={({ pressed }) => [
            styles.loginBtn,
            { backgroundColor: isHR ? Theme.primaryDeep : Theme.primary },
            pressed && { opacity: 0.85 },
          ]}
        >
          {loading
            ? <ActivityIndicator size="small" color={Theme.white} />
            : <Text style={styles.loginBtnText}>Masuk</Text>
          }
        </Pressable>

        {/* Demo fill */}
        <Pressable onPress={fillDemo} style={styles.demoBtn}>
          <Text style={styles.demoBtnText}>Isi Akun Demo {isHR ? 'HR' : 'Karyawan'}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Theme.bg },
  header: {
    paddingTop: 60,
    paddingBottom: 32,
    paddingHorizontal: 24,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  headerRole: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Theme.white,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
  },
  form: {
    flex: 1,
    padding: 24,
    gap: 16,
  },
  fieldGroup: { gap: 6 },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: Theme.textPrimary,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.inputBg,
    borderWidth: 1,
    borderColor: Theme.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: Theme.textPrimary,
  },
  errorBox: {
    backgroundColor: Theme.dangerBg,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FFCDD2',
  },
  errorText: { color: Theme.danger, fontSize: 13 },
  loginBtn: {
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  loginBtnText: {
    color: Theme.white,
    fontSize: 16,
    fontWeight: '700',
  },
  demoBtn: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  demoBtnText: {
    fontSize: 13,
    color: Theme.primary,
    fontWeight: '500',
  },
});
