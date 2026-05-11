import React, { ReactNode } from 'react';
import {
  Modal as RNModal,
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { X } from 'lucide-react-native';
import Theme from '../constants/theme';

// ===== Main Modal =====
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function Modal({ isOpen, onClose, title, children, footer }: ModalProps) {
  return (
    <RNModal
      visible={isOpen}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{title}</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <X size={16} color={Theme.textSecondary} />
            </Pressable>
          </View>

          {/* Content */}
          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>

          {/* Footer */}
          {footer && (
            <View style={styles.footer}>
              {footer}
            </View>
          )}
        </Pressable>
      </Pressable>
    </RNModal>
  );
}

// ===== Confirm Modal =====
interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  confirmColor?: string;
  loading?: boolean;
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Konfirmasi',
  confirmColor = Theme.primary,
  loading = false,
}: ConfirmModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      footer={
        <View style={{ flexDirection: 'row', gap: 8, flex: 1 }}>
          <Pressable
            onPress={onClose}
            style={[styles.footerBtn, { backgroundColor: '#F5F5F5' }]}
          >
            <Text style={{ color: Theme.textPrimary, fontWeight: '600', fontSize: 14 }}>Batal</Text>
          </Pressable>
          <Pressable
            onPress={onConfirm}
            disabled={loading}
            style={[styles.footerBtn, { backgroundColor: loading ? '#E0E0E0' : confirmColor }]}
          >
            <Text style={{ color: Theme.white, fontWeight: '600', fontSize: 14 }}>
              {loading ? 'Memproses...' : confirmLabel}
            </Text>
          </Pressable>
        </View>
      }
    >
      <Text style={{ color: Theme.textSecondary, fontSize: 14, lineHeight: 22 }}>{message}</Text>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Theme.white,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Theme.separator,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Theme.textPrimary,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 16,
    flexGrow: 0,
  },
  footer: {
    padding: 16,
    flexDirection: 'row',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: Theme.separator,
  },
  footerBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
