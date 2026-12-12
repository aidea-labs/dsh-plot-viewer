export const PLOT_API_PATH = '/api/plot-viewer'
export const PLOTS_RESOURCE = 'plots'
export const PLOT_EVENTS_RESOURCE = 'events'
export const PLOT_EVENT = 'plot'
export const PLOT_REMOVED_EVENT = 'plot-removed'

export function plotSessionPath(sessionId: string, resource: typeof PLOTS_RESOURCE | typeof PLOT_EVENTS_RESOURCE): string {
  return `${PLOT_API_PATH}/${encodeURIComponent(sessionId)}/${resource}`
}

export function plotPath(sessionId: string, plotId: string): string {
  return `${plotSessionPath(sessionId, PLOTS_RESOURCE)}/${encodeURIComponent(plotId)}`
}
