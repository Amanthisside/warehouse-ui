import { theme as antdTheme, type ThemeConfig } from 'antd'
import type { ThemeMode } from './ThemeContext'

const FONT_FAMILY =
  "'Inter Variable', 'Inter', 'Segoe UI', system-ui, -apple-system, Roboto, 'Helvetica Neue', Arial, sans-serif"

const LIGHT = {
  primary: '#0B5568',
  onPrimary: '#FFFFFF',
  success: '#1F7A5C',
  error: '#B5472E',
  warning: '#C97A0A',
  text: '#0A2530',
  textSecondary: '#55646A',
  border: '#D3CBB9',
  borderSecondary: '#E1DACB',
  layout: '#F5F1E8',
  container: '#FBF9F4',
  elevated: '#FFFDF8',
  tableHeader: '#F1ECE1',
  tableHover: '#F3EEE4',
  optionSelected: '#E2EDEF',
  segmentedTrack: '#ECE6D9',
  segmentedItem: '#FFFFFF',
  focusRing: 'rgba(11, 85, 104, 0.14)',
}

const DARK = {
  primary: '#3AA0B8',
  onPrimary: '#04212B',
  success: '#1DA478',
  error: '#E8683F',
  warning: '#E8A02E',
  text: '#E9F1F3',
  textSecondary: '#8EA5AD',
  border: '#2A4C5A',
  borderSecondary: '#1D3A46',
  layout: '#07171E',
  container: '#0E2630',
  elevated: '#12303C',
  tableHeader: '#12303C',
  tableHover: '#14323F',
  optionSelected: '#123A46',
  segmentedTrack: '#0A1F28',
  segmentedItem: '#17394A',
  focusRing: 'rgba(58, 160, 184, 0.3)',
}

export function buildAntdTheme(mode: ThemeMode): ThemeConfig {
  const colors = mode === 'dark' ? DARK : LIGHT

  return {
    algorithm: mode === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: colors.primary,
      colorInfo: colors.primary,
      colorSuccess: colors.success,
      colorError: colors.error,
      colorWarning: colors.warning,
      colorTextLightSolid: colors.onPrimary,
      colorText: colors.text,
      colorTextSecondary: colors.textSecondary,
      colorBorder: colors.border,
      colorBorderSecondary: colors.borderSecondary,
      colorBgLayout: colors.layout,
      colorBgContainer: colors.container,
      colorBgElevated: colors.elevated,
      borderRadius: 8,
      fontFamily: FONT_FAMILY,
      fontSize: 14,
      controlHeight: 40,
      motionDurationMid: '0.18s',
    },
    components: {
      Button: { fontWeight: 600, primaryShadow: 'none', defaultShadow: 'none', dangerShadow: 'none' },
      Input: { activeShadow: `0 0 0 3px ${colors.focusRing}` },
      InputNumber: { activeShadow: `0 0 0 3px ${colors.focusRing}` },
      Select: { optionSelectedBg: colors.optionSelected },
      Form: { labelFontSize: 13, verticalLabelPadding: '0 0 6px', itemMarginBottom: 18 },
      Table: {
        headerBg: colors.tableHeader,
        headerColor: colors.textSecondary,
        headerSplitColor: 'transparent',
        rowHoverBg: colors.tableHover,
        borderColor: colors.borderSecondary,
        cellPaddingBlock: 12,
      },
      Modal: {
        titleFontSize: 18,
        contentBg: colors.elevated,
        headerBg: colors.elevated,
        footerBg: colors.elevated,
      },
      Drawer: { colorBgElevated: colors.elevated },
      Segmented: {
        itemSelectedBg: colors.segmentedItem,
        trackBg: colors.segmentedTrack,
        itemSelectedColor: colors.text,
      },
    },
  }
}
