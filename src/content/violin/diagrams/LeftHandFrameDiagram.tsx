import { DiagramFrame, DoubleStroke, Leader, NumberBadge, Note } from './common'

/**
 * Khung tay trái nhìn từ bên cạnh. Thân đàn ở bên trái, cần đàn nằm ngang; cẳng tay và bàn tay nằm trên một đường
 * thẳng từ khuỷu (dưới thân đàn) lên cổ tay; ngón cái là một hình riêng ở dưới cần, đối diện ngón 1–2;
 * hai ngón cong từ trên rơi xuống dây. Nhãn nằm ở lề bên phải / phía dưới, nối bằng đường mảnh tới đúng bộ phận.
 */
/**
 * Hình học của khung tay (đơn vị viewBox). Thân đàn bên trái, cần đàn kéo sang phải: đầu cần (nut) ở x1.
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
  return (
    <DiagramFrame
      width={400}
      height={372}
      maxWidth={440}
      title="Khung tay trái"
      desc="Bàn tay trái nhìn từ bên cạnh. Thân đàn ở bên trái, cần đàn nằm ngang phía trên. Khuỷu tay nằm dưới thân đàn; cẳng tay và cổ tay nằm trên một đường thẳng nét đứt chếch lên tới bàn tay. Ngón cái là một hình riêng nằm dưới cần đàn, đầu ngón cái chạm nhẹ vào cần, đối diện khoảng giữa ngón 1 và ngón 2, rất lỏng. Ngón 1 nằm gần đầu cần (bên phải) nhất, ngón 2 lùi về phía thân đàn. Cả hai cong, đầu ngón rơi xuống dây."
    >
      <Note x={200} y={16} anchor="middle" size={15.2} weight={600} fill="var(--c-ink)">
        Khung tay trái nhìn từ bên cạnh
      </Note>

      {/* thân đàn (trái), cần đàn, dây */}
      <ellipse cx={58} cy={118} rx={50} ry={58} fill="var(--c-mat-varnish)" stroke="var(--c-mat-edge)" strokeWidth={2.2} />
      <Note x={58} y={118} anchor="middle" size={15.2} weight={700} fill="var(--c-mat-hair)">
        thân đàn
      </Note>
      <rect x={G.neck.x0} y={G.neck.top + 1} width={G.neck.x1 - G.neck.x0} height={G.neck.bottom - G.neck.top - 1} rx={6} fill="var(--c-mat-stick)" stroke="var(--c-mat-edge)" strokeWidth={2} />
      <line x1={G.neck.x0} y1={G.neck.top} x2={G.neck.x1} y2={G.neck.top} stroke="var(--c-ink-soft)" strokeWidth={2.2} />

      {/* cẳng tay → cổ tay → bàn tay: một đường thẳng từ khuỷu */}
      <DoubleStroke d="M 62 262 L 176 188" width={30} />
      <ellipse cx={208} cy={166} rx={38} ry={26} transform="rotate(-32 208 166)" fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2.6} />
      <line x1={36} y1={278} x2={236} y2={148} stroke="var(--c-ink-soft)" strokeWidth={1.4} strokeDasharray="5 5" />
      <circle cx={62} cy={262} r={13} fill="var(--c-accent)" stroke="var(--c-surface)" strokeWidth={2} />

      {/* ngón cái: hình riêng dưới cần, đầu ngón chạm cần, gần đối diện ngón 1 */}
      <DoubleStroke d={`M 232 194 C 268 186 270 150 ${G.thumb.x + 2} ${G.thumb.y + 6}`} width={15} />
      <circle cx={G.thumb.x} cy={G.thumb.y} r={8} fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2.4} />

      {/* ngón 1 (gần đầu cần) và ngón 2 (lùi về phía thân đàn): cong từ dưới lên, đầu ngón rơi xuống dây */}
      <DoubleStroke d={`M 214 166 C 224 144 236 122 ${G.tips[1].x} ${G.tips[1].y + 2}`} width={12} />
      <DoubleStroke d={`M 186 168 C 192 146 200 122 ${G.tips[2].x} ${G.tips[2].y + 2}`} width={12} />
      <NumberBadge cx={G.tips[1].x} cy={76} n={1} r={11} />
      <NumberBadge cx={G.tips[2].x} cy={76} n={2} r={11} />

      {/* nhãn ở lề, đường nối mảnh tới đúng bộ phận */}
      <Leader from={[288, 100]} to={[G.tips[1].x + 8, 100]} />
      <Note x={292} y={96} size={15.2} fill="var(--c-ink)" weight={600}>
        ngón cong,
      </Note>
      <Note x={292} y={114} size={15.2} fill="var(--c-ink)" weight={600}>
        bấm đầu ngón
      </Note>

      <Leader from={[288, 166]} to={[G.thumb.x + 8, G.thumb.y + 4]} />
      <Note x={292} y={162} size={15.2} fill="var(--c-ink)" weight={600}>
        ngón cái lỏng,
      </Note>
      <Note x={292} y={180} size={15.2} fill="var(--c-ink)" weight={600}>
        đối diện 1–2
      </Note>

      <Leader from={[176, 262]} to={[138, 215]} />
      <Note x={180} y={266} size={15.2} fill="var(--c-ink)" weight={600}>
        cổ tay thẳng
      </Note>

      <Leader from={[88, 306]} to={[64, 274]} />
      <Note x={92} y={310} size={15.2} fill="var(--c-ink)" weight={600}>
        khuỷu tay dưới thân đàn
      </Note>

      <Note x={200} y={340} anchor="middle" size={15.2}>
        Ngón 1 gần đầu cần, ngón 2 lùi về thân đàn
      </Note>
      <Note x={200} y={360} anchor="middle" size={15.2}>
        Tay nhẹ như cầm quả trứng, không bóp cần
      </Note>
    </DiagramFrame>
  )
}
