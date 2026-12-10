import { t } from '../../../i18n'
import { DiagramFrame, INNER_STROKE, Leader, Note, NumberBadge, OUTER_STROKE } from './common'

/**
 * Hình học của khung tay trái (đơn vị viewBox). Thân đàn bên trái, cần đàn kéo sang phải: đầu cần (nut) ở x1.
 * Ngón 1 gần đầu cần nhất; ngón cao hơn lùi dần về phía thân đàn (x giảm). Mọi đầu ngón nằm trên mặt phím;
 * ngón cái nằm dưới cần, gần đối diện ngón 1. Dùng chung cho hình vẽ và test.
 */
export const FRAME_GEOMETRY = {
  neck: { x0: 104, x1: 260, top: 101, bottom: 117 },
  tips: { 1: { x: 240, y: 99 }, 2: { x: 206, y: 99 } },
  thumb: { x: 240, y: 124 },
} as const

const G = FRAME_GEOMETRY

export function LeftHandFrameDiagram() {
  const d = t.diagrams.leftHandFrame
  return (
    <DiagramFrame width={400} height={372} maxWidth={440} title={d.title} desc={d.desc}>
      <Note x={200} y={16} anchor="middle" size={15.2} weight={600} fill="var(--c-ink)">
        {d.heading}
      </Note>

      {/* thân đàn (trái) với đường chỉ khảm purfling mảnh 1 px */}
      <path
        d="M 16 74 C 46 56 88 64 106 94 L 106 140 C 88 170 46 178 16 160 C 4 148 4 86 16 74 Z"
        fill="var(--c-mat-varnish)"
        stroke="var(--c-mat-edge)"
        strokeWidth={OUTER_STROKE}
        strokeLinejoin="round"
      />
      <path
        d="M 22 80 C 48 64 84 72 100 98 L 100 136 C 84 162 48 170 22 154 C 12 144 12 90 22 80 Z"
        fill="none"
        stroke="var(--c-mat-edge)"
        strokeOpacity={0.45}
        strokeWidth={INNER_STROKE}
      />
      <Note x={58} y={118} anchor="middle" size={15.2} weight={700} fill="var(--c-mat-hair)">
        {d.body}
      </Note>

      {/* cần đàn (gỗ phong) + mặt phím gỗ mun phía trên + lược đàn (nut) ở x1 */}
      <rect
        x={G.neck.x0}
        y={G.neck.top + 4}
        width={G.neck.x1 - G.neck.x0}
        height={G.neck.bottom - G.neck.top - 4}
        rx={5}
        fill="var(--c-mat-stick)"
        stroke="var(--c-mat-edge)"
        strokeWidth={OUTER_STROKE}
      />
      <rect
        x={G.neck.x0 - 6}
        y={G.neck.top}
        width={G.neck.x1 - G.neck.x0 + 6}
        height={6}
        rx={2}
        fill="var(--c-mat-ebony)"
        stroke="var(--c-mat-edge)"
        strokeWidth={INNER_STROKE}
      />
      {/* lược đàn (nut) ở đầu cần x1 */}
      <rect x={G.neck.x1 - 3} y={G.neck.top - 2} width={5} height={8} rx={1.5} fill="var(--c-mat-ebony)" stroke="var(--c-mat-edge)" strokeWidth={INNER_STROKE} />
      {/* dây đàn mảnh phía trên mặt phím */}
      <line x1={G.neck.x0 - 6} y1={G.neck.top - 1} x2={G.neck.x1} y2={G.neck.top - 1} stroke="var(--c-mat-hair)" strokeWidth={INNER_STROKE} />

      {/* cẳng tay → cổ tay thẳng → mu bàn tay liền mạch */}
      <path
        d="M 48 250 L 166 174 C 180 162 200 150 222 154 C 236 158 242 172 234 184 C 224 196 202 204 184 206 L 74 276 C 60 284 40 264 48 250 Z"
        fill="var(--c-accent-soft)"
        stroke="var(--c-ink)"
        strokeWidth={OUTER_STROKE}
        strokeLinejoin="round"
      />
      {/* nét cổ tay thẳng (1 px) + trục thẳng từ khuỷu lên bàn tay */}
      <path d="M 164 176 Q 174 190 182 204" fill="none" stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />
      <line x1={36} y1={278} x2={236} y2={148} stroke="var(--c-ink-soft)" strokeWidth={1.2} strokeDasharray="5 5" />
      <circle cx={62} cy={262} r={11} fill="var(--c-accent)" stroke="var(--c-surface)" strokeWidth={2} />

      {/* ngón cái: thả lỏng dưới cần, đầu ngón chạm mặt dưới cần đối diện ngón 1 */}
      <path
        d={`M 224 184 C 246 182 260 162 252 134 C 249 124 ${G.thumb.x + 6} ${G.thumb.y - 5} ${G.thumb.x - 2} ${G.thumb.y - 3} C ${G.thumb.x - 8} ${G.thumb.y} ${G.thumb.x - 6} ${G.thumb.y + 8} ${G.thumb.x + 2} ${G.thumb.y + 12} C 242 154 234 166 218 172 Z`}
        fill="var(--c-accent-soft)"
        stroke="var(--c-ink)"
        strokeWidth={OUTER_STROKE}
        strokeLinejoin="round"
      />
      <path d="M 244 152 Q 248 156 244 162" fill="none" stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />

      {/* ngón 2 (lùi về phía thân đàn): cong vòm, đầu ngón rơi vuông góc xuống mặt phím */}
      <path
        d={`M 184 160 C 186 136 194 114 ${G.tips[2].x - 6} ${G.tips[2].y + 2} C ${G.tips[2].x - 2} ${G.tips[2].y - 4} ${G.tips[2].x + 6} ${G.tips[2].y - 2} ${G.tips[2].x + 7} ${G.tips[2].y + 5} C 206 122 200 142 198 164 Z`}
        fill="var(--c-accent-soft)"
        stroke="var(--c-ink)"
        strokeWidth={OUTER_STROKE}
        strokeLinejoin="round"
      />
      <line x1={194} y1={134} x2={204} y2={136} stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />

      {/* ngón 1 (gần lược đàn nhất): cong vòm, đầu ngón chạm mặt phím */}
      <path
        d={`M 212 158 C 218 134 226 114 ${G.tips[1].x - 6} ${G.tips[1].y + 2} C ${G.tips[1].x - 2} ${G.tips[1].y - 4} ${G.tips[1].x + 6} ${G.tips[1].y - 2} ${G.tips[1].x + 7} ${G.tips[1].y + 5} C 238 122 232 142 226 164 Z`}
        fill="var(--c-accent-soft)"
        stroke="var(--c-ink)"
        strokeWidth={OUTER_STROKE}
        strokeLinejoin="round"
      />
      <line x1={226} y1={134} x2={236} y2={136} stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />

      <NumberBadge cx={G.tips[1].x} cy={76} n={1} r={11} />
      <NumberBadge cx={G.tips[2].x} cy={76} n={2} r={11} />

      {/* nhãn ở lề, đường nối mảnh tới đúng bộ phận */}
      <Leader from={[288, 100]} to={[G.tips[1].x + 8, 100]} />
      <Note x={292} y={96} size={15.2} fill="var(--c-ink)" weight={600}>
        {d.fingers1}
      </Note>
      <Note x={292} y={114} size={15.2} fill="var(--c-ink)" weight={600}>
        {d.fingers2}
      </Note>

      <Leader from={[288, 166]} to={[G.thumb.x + 8, G.thumb.y + 4]} />
      <Note x={292} y={162} size={15.2} fill="var(--c-ink)" weight={600}>
        {d.thumb1}
      </Note>
      <Note x={292} y={180} size={15.2} fill="var(--c-ink)" weight={600}>
        {d.thumb2}
      </Note>

      <Leader from={[176, 262]} to={[138, 215]} />
      <Note x={180} y={266} size={15.2} fill="var(--c-ink)" weight={600}>
        {d.wrist}
      </Note>

      <Leader from={[88, 306]} to={[64, 274]} />
      <Note x={92} y={310} size={15.2} fill="var(--c-ink)" weight={600}>
        {d.elbow}
      </Note>

      <Note x={200} y={340} anchor="middle" size={15.2}>
        {d.note1}
      </Note>
      <Note x={200} y={360} anchor="middle" size={15.2}>
        {d.note2}
      </Note>
    </DiagramFrame>
  )
}
