import { t } from '../../../i18n'
import { DiagramFrame, Label, Leader, Note } from './common'
import type { Point } from './common'
import { Engraving, ENGRAVING_SIZE } from './engraving'

const W = 400
/** Phần (b) nằm thấp hơn phần (a) một đoạn này. */
const B = 66
const H = 668 + B
/** Cuộn xoắn trong hình khắc (b), toạ độ viewBox. */
const SCROLL_B = [304, 452 + B] as const

/** Hình nhìn từ trên (gốc 300 × 296,4) đặt tại (PX, PY), rộng PW. */
const PX = 40
const PY = 40
const PW = 320
const K = PW / ENGRAVING_SIZE.postureTop.w

/** Đổi toạ độ trên hình gốc sang toạ độ viewBox. */
const at = (x: number, y: number): Point => [PX + x * K, PY + y * K]

/** Trục cây đàn đo trên hình: từ giữa cuộn xoắn tới đầu dưới đuôi đàn (chỗ cằm tì lên đàn). */
const SCROLL_PT = at(8, 11)
const CHIN_PT = at(140, 175)
/** Góc giữa trục cây đàn và đường thẳng phía trước (độ), tính từ chính hình vẽ. */
export const VIOLIN_ANGLE_DEG = (Math.atan2(CHIN_PT[0] - SCROLL_PT[0], CHIN_PT[1] - SCROLL_PT[1]) * 180) / Math.PI

export function PostureAngleDiagram() {
  const d = t.diagrams.postureAngle
  const [ax, ay] = CHIN_PT
  const r = 86
  const th = (VIOLIN_ANGLE_DEG * Math.PI) / 180
  const arcEnd: Point = [ax - r * Math.sin(th), ay - r * Math.cos(th)]
  const frontTop = 52
  return (
    <DiagramFrame width={W} height={H} maxWidth={440} title={d.title} desc={d.desc}>
      {/* ===== (a) Nhìn từ trên ===== */}
      <Note x={14} y={16} size={15.2} weight={700} fill="var(--c-ink)">
        {d.partA}
      </Note>

      <Engraving id="postureTop" x={PX} y={PY} width={PW} />

      {/* đường thẳng phía trước: từ cằm thẳng lên */}
      <line x1={ax} y1={ay} x2={ax} y2={frontTop} stroke="var(--c-ink)" strokeOpacity={0.8} strokeWidth={1.4} strokeDasharray="6 5" />
      <Note x={ax + 8} y={frontTop + 2} size={15.2}>
        {d.front}
      </Note>

      {/* cung góc ≈ 45° từ đường thẳng phía trước tới trục cây đàn */}
      <path
        d={`M ${ax} ${(ay - r).toFixed(1)} A ${r} ${r} 0 0 0 ${arcEnd[0].toFixed(1)} ${arcEnd[1].toFixed(1)}`}
        fill="none"
        stroke="var(--c-accent)"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <text
        x={ax + 8}
        y={ay - r + 2}
        fontSize={16}
        fontWeight={700}
        fill="var(--c-ink)"
        stroke="var(--c-surface)"
        strokeWidth={3}
        paintOrder="stroke"
      >
        ≈ 45°
      </text>

      <Leader from={[100, 48]} to={SCROLL_PT} />
      <Label x={104} y={44} anchor="start" text={d.scroll} />
      <Leader from={[322, 160]} to={at(224, 150)} />
      <Label x={326} y={158} anchor="start" text={d.head} />
      <Leader from={[352, 248]} to={at(266, 214)} />
      <Label x={392} y={236} anchor="end" text={d.shoulder} />

      <Note x={200} y={376} anchor="middle">
        {d.angleNote}
      </Note>

      {/* ===== (b) Nhìn nghiêng ===== */}
      <Note x={14} y={344 + B} size={15.2} weight={700} fill="var(--c-ink)">
        {d.partB}
      </Note>

      {/* hình khắc nhìn nghiêng (Schroeder 1920): đàn nằm ngang, cuộn xoắn ngang tầm mũi/cằm, có đường gióng */}
      <Engraving id="schroederSide" x={40} y={356 + B} width={320} />
      <Leader from={[SCROLL_B[0], SCROLL_B[1] - 34]} to={SCROLL_B} />
      <Label x={SCROLL_B[0]} y={SCROLL_B[1] - 44} anchor="middle" text={d.scroll} />
      <Note x={200} y={612 + B} anchor="middle">
        {d.levelNote1}
      </Note>
      <Note x={200} y={632 + B} anchor="middle">
        {d.levelNote2}
      </Note>
      <Note x={400} y={658 + B} anchor="end" size={12}>
        {d.source}
      </Note>
    </DiagramFrame>
  )
}
