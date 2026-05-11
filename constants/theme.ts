// ===== HRNexa ERP Design System =====
// Color palette, typography, spacing constants

export const Theme = {
  // ---- Primary Brand ----
  primary:    '#0052CC',
  primaryDark:'#003D99',
  primaryDeep:'#001A4D',

  // ---- Semantic Colors ----
  success:    '#4CAF50',
  successBg:  '#E8F5E9',
  warning:    '#FFA726',
  warningBg:  '#FFF3E0',
  danger:     '#EF5350',
  dangerBg:   '#FFEBEE',
  info:       '#0052CC',
  infoBg:     '#E3F2FD',

  // ---- Neutral ----
  white:      '#FFFFFF',
  bg:         '#F5F7FA',
  surface:    '#FFFFFF',
  border:     '#E0E0E0',
  inputBg:    '#F0F7FF',
  separator:  '#F0F0F0',

  // ---- Text ----
  textPrimary:   '#001A4D',
  textSecondary: '#616161',
  textMuted:     '#9E9E9E',
  textWhite:     '#FFFFFF',

  // ---- Gradients (for use with LinearGradient) ----
  gradientBlue:    ['#0052CC', '#003D99'] as [string, string],
  gradientDark:    ['#001A4D', '#0052CC'] as [string, string],
  gradientSuccess: ['#43A047', '#2E7D32'] as [string, string],

  // ---- Status Config ----
  status: {
    Pending:         { bg: '#FFF3E0', text: '#FFA726', border: '#FFA726' },
    Approved:        { bg: '#4CAF50', text: '#FFFFFF', border: 'transparent' },
    Rejected:        { bg: '#EF5350', text: '#FFFFFF', border: 'transparent' },
    Hadir:           { bg: '#4CAF50', text: '#FFFFFF', border: 'transparent' },
    Terlambat:       { bg: '#FFF3E0', text: '#FFA726', border: '#FFA726' },
    Alpha:           { bg: '#EF5350', text: '#FFFFFF', border: 'transparent' },
    'Pulang Cepat':  { bg: '#E3F2FD', text: '#0052CC', border: '#0052CC' },
    'Belum Diproses':{ bg: '#F5F5F5', text: '#616161', border: '#9E9E9E' },
    Diproses:        { bg: '#E3F2FD', text: '#0052CC', border: '#0052CC' },
    'Sudah Dibayar': { bg: '#4CAF50', text: '#FFFFFF', border: 'transparent' },
    Dibayar:         { bg: '#4CAF50', text: '#FFFFFF', border: 'transparent' },
  } as Record<string, { bg: string; text: string; border: string }>,

  // ---- Spacing ----
  sp: {
    xs:  4,
    sm:  8,
    md:  12,
    lg:  16,
    xl:  20,
    xxl: 24,
  },

  // ---- Border Radius ----
  r: {
    sm:   8,
    md:   12,
    lg:   16,
    xl:   20,
    full: 999,
  },

  // ---- Shadow ----
  shadow: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 4,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.12,
      shadowRadius: 16,
      elevation: 8,
    },
  },
};

export default Theme;

// Backward-compat for old Expo template components that import { Colors }
export const Colors = {
  light: {
    text: Theme.textPrimary,
    background: Theme.bg,
    tint: Theme.primary,
    icon: Theme.textMuted,
    tabIconDefault: Theme.textMuted,
    tabIconSelected: Theme.primary,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: '#FFFFFF',
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: '#FFFFFF',
  },
};

