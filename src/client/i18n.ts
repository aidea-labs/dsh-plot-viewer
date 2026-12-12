import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots'

export const plotViewerNamespace = 'plotViewer'

const en = {
  tabTitle: 'Plots',
  guideDescription: 'View generated plots.',
  viewer: 'Plot viewer',
  imageControls: 'Image controls',
  zoom: 'Zoom',
  zoomLevel: 'Zoom level',
  zoomOut: 'Zoom out',
  zoomIn: 'Zoom in',
  fitToWindow: 'Fit to window',
  actualSize: 'Actual size',
  downloadPng: 'Download PNG',
  preview: 'Plot {number} preview',
  previewUnavailable: 'Preview unavailable',
  thumbnails: 'Plot thumbnails',
  plot: 'Plot {number}',
  plotWithTitle: 'Plot {number}: {title}',
  showPlot: 'Show plot {number}',
  showPlotWithTitle: 'Show plot {number}: {title}',
  closePlot: 'Close plot {number}',
  closePlotFailed: 'Could not close the plot. Try again.',
  plotClosed: 'Closed {plot}',
  undoPlot: 'Undo',
  undoPlotExpired: 'This plot can no longer be restored.',
  undoPlotFailed: 'Could not restore the plot.',
  noPlots: 'No plots available.'
}

const zh: typeof en = {
  tabTitle: '绘图',
  guideDescription: '查看生成的图表。',
  viewer: '图表查看器',
  imageControls: '图片控制',
  zoom: '缩放',
  zoomLevel: '缩放比例',
  zoomOut: '缩小',
  zoomIn: '放大',
  fitToWindow: '缩放以适合窗口',
  actualSize: '实际尺寸',
  downloadPng: '下载 PNG',
  preview: '图 {number} 的预览',
  previewUnavailable: '无法预览',
  thumbnails: '图表缩略图',
  plot: '图 {number}',
  plotWithTitle: '图 {number}：{title}',
  showPlot: '查看图 {number}',
  showPlotWithTitle: '查看图 {number}：{title}',
  closePlot: '关闭图 {number}',
  closePlotFailed: '关闭失败，请重试。',
  plotClosed: '已关闭{plot}',
  undoPlot: '撤销',
  undoPlotExpired: '这张图已无法撤销关闭。',
  undoPlotFailed: '恢复图片失败。',
  noPlots: '暂无图表。'
}

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    [plotViewerNamespace]: keyof typeof en
  }
}

export const plotViewerMessages = { en, zh }
export type PlotViewerTranslate = TranslateNS<typeof plotViewerNamespace>
