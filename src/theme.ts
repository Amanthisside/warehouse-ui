import type { ThemeConfig } from 'antd'

export const palette = {
  petrol: '#0B5568',
  petrolDeep: '#08414F',
  sea: '#0A2530',
  verdigris: '#1F7A5C',
  terracotta: '#B5472E',
  signal: '#C97A0A',
  paper: '#F5F1E8',
  surface: '#FBF9F4',
  line: '#E1DACB',
  muted: '#55646A',
}

export const theme: ThemeConfig = {
  token: {
    colorPrimary: palette.petrol,
    colorInfo: palette.petrol,
    colorSuccess: palette.verdigris,
    colorError: palette.terracotta,
    colorWarning: palette.signal,
    colorText: palette.sea,
    colorTextSecondary: palette.muted,
    colorBorder: '#D3CBB9',
    colorBgLayout: palette.paper,
    colorBgContainer: palette.surface,
    borderRadius: 6,
    fontFamily:
      "'Inter Variable', 'Inter', 'Segoe UI', system-ui, -apple-system, Roboto, 'Helvetica Neue', Arial, sans-serif",
    fontSize: 14,
    controlHeight: 40,
    motionDurationMid: '0.18s',
  },
  components: {
    Button: { fontWeight: 600, primaryShadow: 'none', defaultShadow: 'none' },
    Input: { activeShadow: '0 0 0 2px rgba(11, 85, 104, 0.18)' },
    Form: { labelFontSize: 13, verticalLabelPadding: '0 0 6px' },
  },
}
