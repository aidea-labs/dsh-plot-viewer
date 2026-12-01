import { useSyncExternalStore } from 'react'
import type { PlotStore } from './store.js'

// TODO: 我先写一个丑丑的 UI 先用着，等一会下飞机了让 GPT 大人帮我改
// 我挺喜欢 PyCharm 的那个右侧的 Plot 来着，这个项目也是看到那个才做的。
// TODO: 后面如果用的人多了的话再做亮暗模式和 i18n，这个先不着急搞
export function PlotViewer({ store }: { store: PlotStore }) {
  const plots = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot
  )

  const selectedId = useSyncExternalStore(
    store.subscribe,
    store.getSelectedId
  )

  if (!plots.length) {
    return (
      <div style={{ padding: 16 }}>
        No plots available.
      </div>
    )
  }

  const selectedIndex = plots.findIndex(
    plot => plot.id === selectedId
  )

  const index = selectedIndex >= 0
    ? selectedIndex
    : plots.length - 1

  const plot = plots[index]
  const imageUrl = `data:image/png;base64,${plot.data}`

  // 哎，老手艺人了，上次写 html 相关的东西还是大二的时候在上图东馆自习，
  // 本来在学货币银行学，学着学着开始学 html 去了
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      padding: 12,
      gap: 12
    }}>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <button
          disabled={index === 0}
          onClick={() => store.select(plots[index - 1].id)}
        >
          ←
        </button>

        <span>{index + 1} / {plots.length}</span>

        <button
          disabled={index === plots.length - 1}
          onClick={() => store.select(plots[index + 1].id)}
        >
          →
        </button>
      </div>

      <div style={{
        flex: 1,
        minHeight: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'auto'
      }}>
        <img
          src={imageUrl}
          alt={`Plot ${index + 1}`}
          style={{
            maxWidth: '100%',
            maxHeight: '100%',
            objectFit: 'contain'
          }}
        />
      </div>

      <a
        href={imageUrl}
        download={`${plot.id}.png`}
        style={{ textAlign: 'center' }}
      >
        Download PNG
      </a>
    </div>
  )
}
