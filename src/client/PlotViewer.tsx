import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { ButtonHTMLAttributes, CSSProperties, KeyboardEvent } from 'react'
import { Download, ImageOff, Maximize, Minus, Plus, X } from 'lucide-react'
import type { Plot } from '../shared/plot.js'
import type { PlotViewerTranslate } from './i18n.js'
import type { PlotStore } from './store.js'
import type { PlotDeletion, PlotRestoration } from '../shared/protocol.js'

// 图的四周保留 16px
const canvasPadding = 16

type ImageSize = { width: number; height: number }
type ToolButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { label: string }

function plotUrl(plot: Plot) {
  return `data:image/png;base64,${plot.data}`
}

function ToolButton({ label, children, ...props }: ToolButtonProps) {
  return (
    <button type="button" className="plot-viewer__tool" title={label} aria-label={label} {...props}>
      {children}
    </button>
  )
}

function PlotImage({ plot, number, t }: { plot: Plot; number: number; t: PlotViewerTranslate }) {
  const viewport = useRef<HTMLDivElement>(null)
  const [viewportSize, setViewportSize] = useState<ImageSize | null>(null)
  const [imageSize, setImageSize] = useState<ImageSize | null>(null)
  const [zoom, setZoom] = useState<number | null>(null)
  const [failed, setFailed] = useState(false)
  const imageUrl = plotUrl(plot)
  const downloadLabel = t('downloadPng')
  const fitScale = imageSize && viewportSize
    ? Math.min(1, viewportSize.width / imageSize.width, viewportSize.height / imageSize.height)
    : null
  const scale = zoom ?? fitScale
  const imageWidth = imageSize && scale !== null ? Math.max(1, Math.floor(imageSize.width * scale)) : 0

  useEffect(() => {
    const element = viewport.current
    if (!element) return

    const measure = () => {
      setViewportSize({
        width: Math.max(1, element.clientWidth - 2 * canvasPadding),
        height: Math.max(1, element.clientHeight - 2 * canvasPadding)
      })
    }

    const observer = new ResizeObserver(measure)
    observer.observe(element)
    measure()
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    viewport.current?.scrollTo(0, 0)
  }, [zoom])

  function changeZoom(factor: number) {
    if (scale === null) return
    setZoom(Math.max(0.01, Math.min(4, scale * factor)))
  }

  return (
    <div className="plot-viewer__main">
      <div className="plot-viewer__toolbar" role="group" aria-label={t('imageControls')}>
        <div className="plot-viewer__tools" role="group" aria-label={t('zoom')}>
          <ToolButton label={t('zoomOut')} disabled={scale === null || scale <= 0.01} onClick={() => changeZoom(1 / 1.25)}>
            <Minus size={16} aria-hidden="true" />
          </ToolButton>
          <output className="plot-viewer__scale" aria-label={t('zoomLevel')}>
            {scale === null ? '—' : `${Math.max(1, Math.round(scale * 100))}%`}
          </output>
          <ToolButton label={t('zoomIn')} disabled={scale === null || scale >= 4} onClick={() => changeZoom(1.25)}>
            <Plus size={16} aria-hidden="true" />
          </ToolButton>
          <ToolButton label={t('fitToWindow')} disabled={!imageSize} aria-pressed={zoom === null} onClick={() => setZoom(null)}>
            <Maximize size={15} aria-hidden="true" />
          </ToolButton>
          <ToolButton label={t('actualSize')} disabled={!imageSize} aria-pressed={zoom === 1} onClick={() => setZoom(1)}>
            1:1
          </ToolButton>
        </div>
        <div className="plot-viewer__download">
          <a className="plot-viewer__tool" title={downloadLabel} aria-label={downloadLabel} href={imageUrl} download={`${plot.id}.png`}>
            <Download size={16} aria-hidden="true" />
          </a>
        </div>
        <span className="plot-viewer__info">
          {imageSize && <span className="plot-viewer__dimensions">{imageSize.width.toLocaleString()} × {imageSize.height.toLocaleString()} </span>}
          PNG
        </span>
      </div>

      <div ref={viewport} className="plot-viewer__viewport" tabIndex={0} role="region" aria-label={t('preview', { number })}>
        {failed ? (
          <p className="plot-viewer__empty" role="status">{t('previewUnavailable')}</p>
        ) : (
          <div className="plot-viewer__image-area">
            <img
              className="plot-viewer__image"
              src={imageUrl}
              alt={t('plot', { number })}
              style={{ width: imageWidth }}
              onLoad={({ currentTarget: image }) => setImageSize({ width: image.naturalWidth, height: image.naturalHeight })}
              onError={() => setFailed(true)}
            />
          </div>
        )}
      </div>
    </div>
  )
}

function PlotThumbnail({ plot }: { plot: Plot }) {
  const [failed, setFailed] = useState(false)
  const [wide, setWide] = useState(false)

  return (
    <span className="plot-viewer__thumbnail-preview">
      {failed ? (
        <ImageOff size={18} aria-hidden="true" />
      ) : (
        <img
          className={wide ? 'plot-viewer__thumbnail-image--wide' : undefined}
          src={plotUrl(plot)}
          alt=""
          loading="lazy"
          onLoad={({ currentTarget: image }) => setWide(image.naturalWidth > 4 * image.naturalHeight)}
          onError={() => setFailed(true)}
        />
      )}
    </span>
  )
}

function PlotHistory({ plots, selectedId, select, close, t }: {
  plots: Plot[]
  selectedId: string
  select: PlotStore['select']
  close: (plot: Plot, number: number) => Promise<void>
  t: PlotViewerTranslate
}) {
  const rail = useRef<HTMLElement>(null)
  const selectedThumbnail = useRef<HTMLButtonElement>(null)
  const pending = useRef(new Set<string>())
  const [closeFailed, setCloseFailed] = useState(false)

  useEffect(() => {
    const container = rail.current
    const thumbnail = selectedThumbnail.current
    if (!container || !thumbnail) return

    const frame = container.getBoundingClientRect()
    const item = thumbnail.getBoundingClientRect()
    if (item.top < frame.top) container.scrollTop += item.top - frame.top
    if (item.bottom > frame.bottom) container.scrollTop += item.bottom - frame.bottom
  }, [selectedId, plots.length])

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    const nextIndex = index + (event.key === 'ArrowDown' ? 1 : -1)
    const next = plots[nextIndex]
    if (!next) return

    select(next.id)
    rail.current?.querySelectorAll<HTMLButtonElement>('.plot-viewer__thumbnail')[nextIndex]?.focus()
  }

  async function closePlot(plot: Plot, index: number) {
    const plotId = plot.id
    if (pending.current.has(plotId)) return
    pending.current.add(plotId)
    setCloseFailed(false)
    const thumbnails = rail.current?.querySelectorAll<HTMLButtonElement>('.plot-viewer__thumbnail')
    const focusTarget = thumbnails?.[index + 1] ?? thumbnails?.[index - 1] ?? rail.current?.parentElement
    focusTarget?.focus({ preventScroll: true })
    try {
      await close(plot, index + 1)
    } catch (error) {
      console.error('[plot-viewer] Cannot close plot', error)
      setCloseFailed(true)
    } finally {
      pending.current.delete(plotId)
    }
  }

  return (
    <aside ref={rail} className="plot-viewer__rail" aria-label={t('thumbnails')}>
      {closeFailed && <p className="plot-viewer__close-error" role="alert">{t('closePlotFailed')}</p>}
      <ul className="plot-viewer__thumbnails">
        {plots.map((plot, index) => {
          const selected = plot.id === selectedId
          const number = index + 1
          const title = plot.metadata?.title
          const tooltip = title ? t('plotWithTitle', { number, title }) : t('plot', { number })
          const label = title ? t('showPlotWithTitle', { number, title }) : t('showPlot', { number })
          const closeLabel = t('closePlot', { number })
          return (
            <li className="plot-viewer__thumbnail-card" key={plot.id}>
              <button
                ref={selected ? selectedThumbnail : null}
                type="button"
                className="plot-viewer__thumbnail"
                aria-current={selected ? 'true' : undefined}
                aria-label={label}
                title={tooltip}
                onClick={() => select(plot.id)}
                onKeyDown={event => handleKeyDown(event, index)}
              >
                <span className="plot-viewer__thumbnail-number" aria-hidden="true">{number}</span>
                <PlotThumbnail plot={plot} />
              </button>
              <ToolButton
                className="plot-viewer__tool plot-viewer__close"
                label={closeLabel}
                onClick={() => void closePlot(plot, index)}
              >
                <X size={14} aria-hidden="true" />
              </ToolButton>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}

type CloseNotice = { deletion: PlotDeletion; number: number; title?: string; holdMs: number }
type Notices = { current?: CloseNotice; leaving?: CloseNotice }

const noticeFadeMs = 1_000
const noticeSlideMs = 240
const noticeErrorMs = 5_000

export function PlotViewer({ store, deletePlot, restorePlot, t }: {
  store: PlotStore
  deletePlot: (id: string) => Promise<PlotDeletion | null>
  restorePlot: (deletion: PlotDeletion) => Promise<PlotRestoration | null>
  t: PlotViewerTranslate
}) {
  const viewer = useRef<HTMLElement>(null)
  const latestSequence = useRef(0)
  const [notices, setNotices] = useState<Notices>({})
  const [restoring, setRestoring] = useState<number>()
  const [restoreError, setRestoreError] = useState<'undoPlotExpired' | 'undoPlotFailed'>()
  const plots = useSyncExternalStore(store.subscribe, store.getSnapshot)
  const selectedId = useSyncExternalStore(store.subscribe, store.getSelectedId)
  const selectedIndex = plots.findIndex(plot => plot.id === selectedId)
  const index = selectedIndex >= 0 ? selectedIndex : plots.length - 1
  const plot = plots[index]

  useEffect(() => {
    const current = notices.current
    if (!current) return
    const timer = setTimeout(() => {
      const element = viewer.current
      const focused = element?.ownerDocument.activeElement
      if (element?.contains(focused ?? null) && focused?.closest('.plot-viewer__notice')) element.focus()
      setNotices(state => state.current === current ? { leaving: state.leaving } : state)
    }, Math.max(0, current.deletion.undoUntil - Date.now()))
    return () => clearTimeout(timer)
  }, [notices.current])

  useEffect(() => {
    if (!notices.leaving) return
    const timer = setTimeout(() => setNotices(state => ({ current: state.current })), noticeSlideMs)
    return () => clearTimeout(timer)
  }, [notices.leaving])

  useEffect(() => {
    if (!restoreError) return
    const timer = setTimeout(() => setRestoreError(undefined), noticeErrorMs)
    return () => clearTimeout(timer)
  }, [restoreError])

  async function close(plot: Plot, number: number) {
    const deletion = await deletePlot(plot.id)
    store.close(plot.id, deletion?.sequence)
    if (!deletion || deletion.sequence <= latestSequence.current || deletion.undoUntil <= Date.now()) return

    latestSequence.current = deletion.sequence
    setRestoreError(undefined)
    const notice = {
      deletion,
      number,
      title: plot.metadata?.title,
      holdMs: Math.max(0, deletion.undoUntil - Date.now() - noticeFadeMs)
    }
    setNotices(state => ({ current: notice, leaving: state.current }))
  }

  function canUndo(notice: CloseNotice) {
    const { deletion } = notice
    return restoring !== deletion.sequence
      && latestSequence.current === deletion.sequence
      && Date.now() < deletion.undoUntil
  }

  async function undo(notice: CloseNotice) {
    if (!canUndo(notice)) return
    const { deletion } = notice
    const element = viewer.current
    const focused = element?.ownerDocument.activeElement
    if (element?.contains(focused ?? null) && focused?.matches('.plot-viewer__undo')) element.focus()
    setRestoring(deletion.sequence)
    try {
      const restoration = await restorePlot(deletion)
      if (restoration) store.restore(restoration)
      else if (latestSequence.current === deletion.sequence) setRestoreError('undoPlotExpired')
    } catch (error) {
      console.error('[plot-viewer] Cannot restore plot', error)
      if (latestSequence.current === deletion.sequence) setRestoreError('undoPlotFailed')
    } finally {
      setRestoring(sequence => sequence === deletion.sequence ? undefined : sequence)
      setNotices(state => state.current === notice ? { leaving: state.leaving } : state)
    }
  }

  function handleUndoShortcut(event: KeyboardEvent<HTMLElement>) {
    const notice = notices.current
    if (!notice || !canUndo(notice) || event.defaultPrevented || event.repeat || event.nativeEvent.isComposing) return
    if (event.key.toLowerCase() !== 'z' || event.altKey || event.shiftKey) return

    const panel = event.currentTarget
    const document = panel.ownerDocument
    const focused = document.activeElement
    if (!focused || !panel.contains(focused) || focused.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return

    const device = document.documentElement.dataset.platform ?? document.defaultView?.navigator.platform ?? ''
    const isMac = /mac|darwin|iphone|ipad/i.test(device)
    if (!(isMac ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey)) return

    event.preventDefault()
    event.stopPropagation()
    void undo(notice)
  }

  return (
    <section ref={viewer} className="plot-viewer" aria-label={t('viewer')} tabIndex={-1} onKeyDown={handleUndoShortcut}>
      {plot ? (
        <>
          <PlotImage key={plot.id} plot={plot} number={index + 1} t={t} />
          <PlotHistory plots={plots} selectedId={plot.id} select={store.select} close={close} t={t} />
        </>
      ) : (
        <p className="plot-viewer__empty" role="status">{t('noPlots')}</p>
      )}
      <div className="plot-viewer__notice-slot">
        {[notices.leaving, notices.current].map(notice => {
          if (!notice) return null
          const { deletion, number, title } = notice
          const leaving = notice === notices.leaving
          const plotLabel = title ? t('plotWithTitle', { number, title }) : t('plot', { number })
          const message = t('plotClosed', { plot: plotLabel })
          const style = {
            '--plot-viewer-notice-hold': `${notice.holdMs}ms`,
            '--plot-viewer-notice-fade': `${noticeFadeMs}ms`,
            '--plot-viewer-notice-slide': `${noticeSlideMs}ms`
          } as CSSProperties
          return (
            <div
              key={deletion.ticket}
              className={leaving ? 'plot-viewer__notice plot-viewer__notice--leaving' : 'plot-viewer__notice'}
              aria-hidden={leaving || undefined}
              style={style}
            >
              <span className="plot-viewer__notice-message" role={leaving ? undefined : 'status'} title={message}>{message}</span>
              <button
                type="button"
                className="plot-viewer__undo"
                disabled={leaving || restoring === deletion.sequence}
                onClick={() => void undo(notice)}
              >
                {t('undoPlot')}
              </button>
            </div>
          )
        })}
        {restoreError && !notices.current && (
          <p className="plot-viewer__notice plot-viewer__notice--error" role="alert">{t(restoreError)}</p>
        )}
      </div>
    </section>
  )
}
