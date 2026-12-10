import { useEffect, useState } from 'react'

/**
 * Bản khắc minh hoạ thuộc phạm vi công cộng (giáo trình violin thế kỷ 19 – đầu 20), đồ lại thành đường vector.
 * Dữ liệu đường nằm trong `engravings/*.ts`, chỉ nạp khi sơ đồ cần (không nằm trong chunk trang bài học).
 */
const LOADERS = {
  honeymanOutside: () => import('./engravings/honeymanOutside'),
  honeymanInside: () => import('./engravings/honeymanInside'),
  schroederSide: () => import('./engravings/schroederSide'),
  spohrLeftArm: () => import('./engravings/spohrLeftArm'),
} as const

export type EngravingId = keyof typeof LOADERS

/** Kích thước gốc (đơn vị của dữ liệu đường) — biết trước để dàn trang không phải chờ nạp dữ liệu. Có test đối chiếu. */
export const ENGRAVING_SIZE: Record<EngravingId, { w: number; h: number }> = {
  honeymanOutside: { w: 190, h: 177.5 },
  honeymanInside: { w: 190, h: 173.1 },
  schroederSide: { w: 380, h: 289 },
  spohrLeftArm: { w: 380, h: 219.9 },
}

export async function loadEngraving(id: EngravingId): Promise<{ w: number; h: number; d: string }> {
  return (await LOADERS[id]()).engraving
}

interface EngravingProps {
  id: EngravingId
  x: number
  y: number
  /** Bề rộng hiển thị (đơn vị viewBox của sơ đồ); chiều cao theo đúng tỉ lệ. */
  width: number
}

/** Vẽ bản khắc bằng màu mực của giao diện (đổi theo sáng/tối). */
export function Engraving({ id, x, y, width }: EngravingProps) {
  const [d, setD] = useState<string | null>(null)
  useEffect(() => {
    let alive = true
    void loadEngraving(id).then((e) => {
      if (alive) setD(e.d)
    })
    return () => {
      alive = false
    }
  }, [id])
  if (!d) return null
  const k = width / ENGRAVING_SIZE[id].w
  return <path d={d} transform={`translate(${x} ${y}) scale(${k})`} fill="var(--c-ink)" fillRule="evenodd" data-engraving={id} />
}

/** Chiều cao hiển thị của bản khắc khi đặt rộng `width`. */
export function engravingHeight(id: EngravingId, width: number): number {
  const s = ENGRAVING_SIZE[id]
  return (s.h * width) / s.w
}
