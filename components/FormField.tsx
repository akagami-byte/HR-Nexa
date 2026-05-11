import React, { ReactNode, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  TextStyle,
  TextInputProps,
  ScrollView,
} from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import Theme from '../constants/theme';

// ===== FormField Wrapper =====
interface FormFieldProps {
  label: string;
  required?: boolean;
  children: ReactNode;
  error?: string;
}

export function FormField({ label, required, children, error }: FormFieldProps) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={styles.label}>
        {label}
        {required && <Text style={{ color: Theme.danger }}> *</Text>}
      </Text>
      {children}
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

// ===== Input =====
interface InputProps extends TextInputProps {
  error?: boolean;
}

export function Input({ error, style, ...props }: InputProps) {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      {...props}
      style={[
        styles.input,
        focused && styles.inputFocused,
        error && styles.inputError,
        style as TextStyle,
      ]}
      onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
      onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
      placeholderTextColor={Theme.textMuted}
    />
  );
}

// ===== Textarea =====
export function Textarea({ error, style, ...props }: InputProps) {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      {...props}
      multiline
      numberOfLines={4}
      textAlignVertical="top"
      style={[
        styles.textarea,
        focused && styles.inputFocused,
        error && styles.inputError,
        style as TextStyle,
      ]}
      onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
      onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
      placeholderTextColor={Theme.textMuted}
    />
  );
}

// ===== SelectField (custom dropdown) =====
interface SelectOption { label: string; value: string }

interface SelectFieldProps {
  value: string;
  onChange: (val: string) => void;
  options: SelectOption[];
  placeholder?: string;
  error?: boolean;
}

export function SelectField({ value, onChange, options, placeholder, error }: SelectFieldProps) {
  const [open, setOpen] = useState(false);
  const selected = options.find(o => o.value === value);

  return (
    <View style={{ zIndex: 10 }}>
      <Pressable
        onPress={() => setOpen(!open)}
        style={[styles.input, styles.selectRow, error && styles.inputError]}
      >
        <Text style={{ color: selected ? Theme.textPrimary : Theme.textMuted, fontSize: 14, flex: 1 }}>
          {selected ? selected.label : (placeholder ?? 'Pilih...')}
        </Text>
        <ChevronDown size={16} color={Theme.textMuted} />
      </Pressable>

      {open && (
        <View style={styles.dropdown}>
          <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={false}>
            {options.map((opt) => (
              <Pressable
                key={opt.value}
                style={[styles.dropdownItem, opt.value === value && styles.dropdownItemActive]}
                onPress={() => { onChange(opt.value); setOpen(false); }}
              >
                <Text style={{ color: opt.value === value ? Theme.primary : Theme.textPrimary, fontSize: 14 }}>
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: Theme.textPrimary,
  },
  errorText: {
    fontSize: 11,
    color: Theme.danger,
    marginTop: 2,
  },
  input: {
    height: 44,
    backgroundColor: Theme.inputBg,
    borderWidth: 1,
    borderColor: Theme.border,
    borderRadius: Theme.r.md,
    paddingHorizontal: 12,
    fontSize: 14,
    color: Theme.textPrimary,
  },
  inputFocused: {
    borderColor: Theme.primary,
  },
  inputError: {
    borderColor: Theme.danger,
  },
  textarea: {
    minHeight: 88,
    backgroundColor: Theme.inputBg,
    borderWidth: 1,
    borderColor: Theme.border,
    borderRadius: Theme.r.md,
    padding: 12,
    fontSize: 14,
    color: Theme.textPrimary,
  },
  selectRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dropdown: {
    position: 'absolute',
    top: 46,
    left: 0,
    right: 0,
    backgroundColor: Theme.white,
    borderRadius: Theme.r.md,
    borderWidth: 1,
    borderColor: Theme.border,
    maxHeight: 180,
    zIndex: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 8,
  },
  dropdownItem: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Theme.separator,
  },
  dropdownItemActive: {
    backgroundColor: '#F0F7FF',
  },
});
