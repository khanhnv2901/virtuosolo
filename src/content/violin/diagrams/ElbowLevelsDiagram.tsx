import { stringName, t } from '../../../i18n'
import { DiagramFrame, Note } from './common'
import { Engraving, ENGRAVING_SIZE } from './engraving'

const W = 400
const H = 392

/**
 * Hai hình dùng chung một thang và một gốc toạ độ (cùng y, cùng tỉ lệ) nên đầu và vai của hai người khớp nhau.
 * Bề rộng hiển thị: G = 190, E = 190 × 165,7 / 190.
 */
const TOP = 84
const G_X = 6
const E_X = 204
const G_WIDTH = 190
const E_WIDTH = (G_WIDTH * ENGRAVING_SIZE.elbowE.w) / ENGRAVING_SIZE.elbowG.w
/** Mức vai (nét đứt tham chiếu), tính theo toạ độ hình gốc. */
const SHOULDER_Y = 57

/** Toạ độ viewBox của khuỷu tay phải theo từng dây và mức vai (dùng chung cho hình vẽ và unit test: khuỷu G cao hơn khuỷu E rõ rệt). */
export const ELBOW_GEOMETRY = {
  G: { x: G_X + 182, y: TOP + 61 },
  E: { x: E_X + 153, y: TOP + 132 },
  shoulderY: TOP + SHOULDER_Y,
} as const

export function ElbowLevelsDiagram() {
  const d = t.diagrams.elbowLevels
  const g = ELBOW_GEOMETRY
  return (
    <DiagramFrame width={W} height={H} maxWidth={440} title={d.title} desc={d.desc}>
      <Note x={200} y={16} anchor="middle" size={15.2} fill="var(--c-ink)" weight={600}>
        {d.heading1}
      </Note>
      <Note x={200} y={36} anchor="middle">
        {d.heading2}
      </Note>

      <text x={G_X + 6} y={TOP - 14} fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
        {d.stringTitle(stringName('G'), 'G')}
      </text>
      <text x={E_X + 6} y={TOP - 14} fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
        {d.stringTitle(stringName('E'), 'E')}
      </text>

      <Engraving id="elbowG" x={G_X} y={TOP} width={G_WIDTH} />
      <Engraving id="elbowE" x={E_X} y={TOP} width={E_WIDTH} />

      {/* mức vai chung cho hai hình */}
      <line x1={4} y1={g.shoulderY} x2={396} y2={g.shoulderY} stroke="var(--c-ink-soft)" strokeWidth={1.4} strokeDasharray="6 5" />

      {/* khuỷu tay phải */}
      {[g.G, g.E].map((p) => (
        <g key={p.y}>
          <circle cx={p.x} cy={p.y} r={10} fill="var(--c-accent)" fillOpacity={0.22} stroke="var(--c-accent)" strokeWidth={2.4} />
          <circle cx={p.x} cy={p.y} r={3} fill="var(--c-accent)" />
        </g>
      ))}

      <text x={G_X + 6} y={TOP + 196} fontSize={15.2} fill="var(--c-ink-soft)">
        {d.levelHigh}
      </text>
      <text x={E_X + 6} y={TOP + 196} fontSize={15.2} fill="var(--c-ink-soft)">
        {d.levelLow}
      </text>

      <Note x={200} y={306} anchor="middle" size={15.2} fill="var(--c-ink)">
        {d.summary1}
      </Note>
      <Note x={200} y={326} anchor="middle" size={15.2} fill="var(--c-ink)">
        {d.summary2}
      </Note>

      {/* chú giải: nét + chấm, kèm chữ */}
      <circle cx={26} cy={H - 14} r={7} fill="var(--c-accent)" fillOpacity={0.22} stroke="var(--c-accent)" strokeWidth={2.4} />
      <Note x={40} y={H - 14} size={15.2} fill="var(--c-ink)">
        {d.legendElbow}
      </Note>
      <line x1={20} y1={H - 36} x2={32} y2={H - 36} stroke="var(--c-ink-soft)" strokeWidth={1.4} strokeDasharray="4 3" />
      <Note x={40} y={H - 36} size={15.2} fill="var(--c-ink)">
        {d.legendShoulder}
      </Note>
    </DiagramFrame>
  )
}
