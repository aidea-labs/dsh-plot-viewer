import type { Plot } from './plot.js'

export const PLOT_API_PATH = '/api/plot-viewer'
export const PLOTS_RESOURCE = 'plots'
export const PLOT_EVENTS_RESOURCE = 'events'
export const PLOT_EVENT = 'plot'
export const PLOT_REMOVED_EVENT = 'plot-removed'
export const PLOT_RESTORED_EVENT = 'plot-restored'
export const PLOT_RESTORE_RESOURCE = 'restore'
/** 站点 logo（docs/images/logo.svg）的接口路径。 */
export const LOGO_PATH = `${PLOT_API_PATH}/logo.svg`
export const undoPlotWindowMs = 5_000

export interface PlotDeletion {
  plotId: string
  ticket: string
  sequence: number
  undoUntil: number
}

export interface PlotRestoration {
  plot: Plot
  sequence: number
}

export function plotSessionPath(sessionId: string, resource: typeof PLOTS_RESOURCE | typeof PLOT_EVENTS_RESOURCE): string {
  return `${PLOT_API_PATH}/${encodeURIComponent(sessionId)}/${resource}`
}

export function plotPath(sessionId: string, plotId: string): string {
  return `${plotSessionPath(sessionId, PLOTS_RESOURCE)}/${encodeURIComponent(plotId)}`
}

export function restorePlotPath(sessionId: string, deletion: PlotDeletion): string {
  return `${plotPath(sessionId, deletion.plotId)}/${PLOT_RESTORE_RESOURCE}?ticket=${encodeURIComponent(deletion.ticket)}`
}
