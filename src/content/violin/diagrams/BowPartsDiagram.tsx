import { DiagramFrame, Label, Leader, Note } from './common'

const W = 400
const H = 262

const STICK = 'M 112 112 Q 236 138 352 108'

export function BowPartsDiagram() {
  return (
    <DiagramFrame
      width={W}
      height={H}
      maxWidth={440}
      title="Các bộ phận của cây vĩ"
      desc="Cây vĩ nằm ngang, gốc vĩ ở bên trái, đầu vĩ ở bên phải. Từ trái sang phải: ốc vĩ ở tận cùng, gốc vĩ màu đen, thân vĩ là thanh gỗ phía trên, lông vĩ là dải lông phía dưới, và đầu vĩ ở mút phải. Thân vĩ cong nhẹ vào phía lông vĩ, nên ở giữa khoảng cách giữa thân và lông hẹp hơn hai đầu."
    >
      {/* đường thẳng tham chiếu (nét đứt) */}
      <line
        x1={112}
        y1={112}
        x2={352}
        y2={108}
        stroke="var(--c-ink-soft)"
        strokeOpacity={0.6}
        strokeWidth={1.2}
        strokeDasharray="5 5"
      />

      {/* lông vĩ */}
      <rect x={118} y={140} width={236} height={8} rx={4} fill="var(--c-mat-hair)" stroke="var(--c-mat-edge)" strokeWidth={1.6} />
      <line x1={126} y1={144} x2={346} y2={144} stroke="var(--c-mat-edge)" strokeOpacity={0.4} strokeWidth={0.9} />

      {/* thân vĩ: gỗ nâu, có viền */}
      <path d={STICK} fill="none" stroke="var(--c-mat-edge)" strokeWidth={10.5} strokeLinecap="round" />
      <path d={STICK} fill="none" stroke="var(--c-mat-stick)" strokeWidth={6} strokeLinecap="round" />
      {/* quấn da / chỉ ở đoạn tay cầm */}
      <path d="M 124 113 Q 140 117 156 119" fill="none" stroke="var(--c-mat-edge)" strokeWidth={9.5} strokeLinecap="butt" />
      <path d="M 124 113 Q 140 117 156 119" fill="none" stroke="var(--c-mat-ebony)" strokeWidth={6.5} strokeLinecap="butt" />

      {/* đầu vĩ */}
      <path
        d="M 334 108 Q 352 96 372 100 L 369 118 Q 362 134 354 142 L 346 138 Q 350 124 336 118 Z"
        fill="var(--c-mat-stick)"
        stroke="var(--c-mat-edge)"
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <path d="M 346 108 Q 356 104 364 106" fill="none" stroke="var(--c-mat-edge)" strokeOpacity={0.6} strokeWidth={1.2} strokeLinecap="round" />

      {/* gốc vĩ: khối gỗ đen */}
      <path
        d="M 66 148 L 70 122 Q 72 108 90 108 L 124 112 Q 128 130 124 150 Q 94 154 66 148 Z"
        fill="var(--c-mat-ebony)"
        stroke="var(--c-mat-edge)"
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <path d="M 78 140 Q 96 144 116 142" fill="none" stroke="var(--c-mat-hair)" strokeWidth={2} strokeLinecap="round" />
      <circle cx={96} cy={126} r={4.5} fill="var(--c-mat-hair)" stroke="var(--c-mat-edge)" strokeWidth={1.2} />

      {/* ốc vĩ (núm vặn) */}
      <rect x={36} y={126} width={32} height={20} rx={5} fill="var(--c-mat-ebony)" stroke="var(--c-mat-edge)" strokeWidth={2} />
      <line x1={46} y1={127} x2={46} y2={145} stroke="var(--c-mat-edge)" strokeOpacity={0.7} strokeWidth={1.2} />
      <line x1={54} y1={127} x2={54} y2={145} stroke="var(--c-mat-edge)" strokeOpacity={0.7} strokeWidth={1.2} />
      <rect x={28} y={129} width={9} height={14} rx={3} fill="var(--c-mat-ebony)" stroke="var(--c-mat-edge)" strokeWidth={1.6} />

      {/* nhãn phía trên */}
      <Leader from={[98, 64]} to={[98, 108]} />
      <Label x={98} y={50} anchor="middle" text="Gốc vĩ" term="frog" />
      <Leader from={[232, 82]} to={[232, 124]} />
      <Label x={232} y={68} anchor="middle" text="Thân vĩ" term="stick" />
      <Leader from={[352, 64]} to={[356, 104]} />
      <Label x={392} y={50} anchor="end" text="Đầu vĩ" term="tip" />

      {/* nhãn phía dưới */}
      <Leader from={[52, 186]} to={[52, 146]} />
      <Label x={20} y={198} text="Ốc vĩ" term="screw" />
      <Leader from={[240, 186]} to={[240, 147]} />
      <Label x={240} y={198} anchor="middle" text="Lông vĩ" term="hair" />

      <Note x={200} y={228} anchor="middle">
        Thân vĩ cong nhẹ vào phía lông vĩ.
      </Note>
      <Note x={200} y={246} anchor="middle">
        Nét đứt: đường thẳng để so sánh.
      </Note>
    </DiagramFrame>
  )
}
