export interface PlotMetadata {
  title?: string
  // The original Unix timestamp in nanoseconds, kept as text to preserve precision.
  timestamp?: string
}

export interface Plot {
  id: string
  path: string
  data: string
  metadata: PlotMetadata
  createdAt: number | null  // 图片创建的时间
}
