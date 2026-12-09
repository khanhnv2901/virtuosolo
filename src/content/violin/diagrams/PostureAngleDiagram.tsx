import { DiagramFrame, Label, Leader, Note } from './common'

const W = 400
const H = 560

/** Tâm xoay của cây đàn trong hình nhìn từ trên (dưới cằm, trên vai trái). */
const PX = 184
const PY = 236

export function PostureAngleDiagram() {
  // cung 45° giữa đường thẳng phía trước và trục cây đàn
  const r = 84
  const k = r * Math.SQRT1_2
  return (
    <DiagramFrame
      width={W}
      height={H}
      maxWidth={440}
      title="Tư thế đặt đàn: góc 45 độ và độ cao cuộn xoắn"
      desc="Hình trên nhìn từ trên xuống: đầu và hai vai của người chơi vẽ bằng hình đơn giản, mặt hướng lên phía trên hình. Từ vai trái và cằm, cây đàn chĩa chếch sang trái, lệch khoảng 45 độ so với đường thẳng phía trước người chơi (nét đứt); góc 45 độ được đánh dấu bằng một cung tròn. Hình dưới nhìn từ bên cạnh: cuộn xoắn của cây đàn nằm ngang tầm mũi hoặc cằm, nét đứt ngang nối từ mũi tới cuộn xoắn, và mặt hơi cúi nghiêng về phía cây đàn một chút."
    >
      <Note x={14} y={16} size={15.2} weight={700} fill="var(--c-ink)">
        a) Nhìn từ trên xuống
      </Note>

      {/* phía trước */}
      <line x1={PX} y1={PY} x2={PX} y2={50} stroke="var(--c-ink-soft)" strokeOpacity={0.75} strokeWidth={1.4} strokeDasharray="6 5" />
      <Note x={PX + 8} y={52} size={15.2}>
        phía trước
      </Note>

      {/* vai và đầu */}
      <ellipse cx={216} cy={262} rx={96} ry={30} fill="var(--c-surface-2)" stroke="var(--c-ink-soft)" strokeWidth={2} />
      {/* đầu hơi quay sang trái, về phía cây đàn (mũi chỉ chếch lên-trái) */}
      <g transform="rotate(-18 220 238)">
        <ellipse cx={220} cy={238} rx={30} ry={36} fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2.5} />
        <path d="M 212 204 Q 220 188 228 204" fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2.5} strokeLinejoin="round" />
      </g>

      {/* cây đàn nhìn từ trên: thân, cần, cuộn xoắn */}
      <g transform={`translate(${PX} ${PY}) rotate(-45)`}>
        <rect x={-4.5} y={-150} width={9} height={84} rx={3} fill="var(--c-line)" stroke="var(--c-ink-soft)" strokeWidth={1.6} />
        <circle cx={0} cy={-158} r={9} fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2} />
        <path
          d="M 0 2 C -14 2 -20 -6 -20 -16 C -20 -26 -12 -28 -12 -38 C -12 -46 -17 -50 -16 -58 C -15 -68 -8 -74 0 -74 C 8 -74 15 -68 16 -58 C 17 -50 12 -46 12 -38 C 12 -28 20 -26 20 -16 C 20 -6 14 2 0 2 Z"
          fill="var(--c-accent-soft)"
          stroke="var(--c-accent)"
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
      </g>

      {/* cung 45° */}
      <path
        d={`M ${PX} ${PY - r} A ${r} ${r} 0 0 0 ${(PX - k).toFixed(1)} ${(PY - k).toFixed(1)}`}
        fill="none"
        stroke="var(--c-accent)"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <text
        x={PX - 62}
        y={PY - 104}
        textAnchor="middle"
        fontSize={16}
        fontWeight={700}
        fill="var(--c-ink)"
        stroke="var(--c-surface)"
        strokeWidth={3}
        paintOrder="stroke"
      >
        ≈ 45°
      </text>

      <Leader from={[330, 160]} to={[246, 234]} />
      <Label x={334} y={156} anchor="start" text="Đầu" />
      <Leader from={[326, 286]} to={[300, 274]} />
      <Label x={330} y={286} text="Vai" />
      <Leader from={[96, 78]} to={[70, 118]} />
      <Label x={100} y={72} anchor="start" text="Cuộn xoắn" />

      <Note x={200} y={312} anchor="middle">
        Đàn chếch sang trái khoảng 45° so với phía trước
      </Note>

      {/* ===== b) nhìn nghiêng ===== */}
      <Note x={14} y={344} size={15.2} weight={700} fill="var(--c-ink)">
        b) Nhìn từ bên cạnh
      </Note>

      {/* vai + thân */}
      <path d="M 40 520 L 40 470 Q 40 446 78 442 L 150 442 Q 176 444 176 470 L 176 520 Z" fill="var(--c-surface-2)" stroke="var(--c-ink-soft)" strokeWidth={2} />
      {/* cổ */}
      <rect x={96} y={420} width={28} height={30} rx={8} fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2} />
      {/* đầu hơi cúi: xoay nhẹ, mũi hướng phải */}
      <g transform="rotate(8 110 398)">
        <ellipse cx={108} cy={396} rx={36} ry={40} fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2.5} />
        <path d="M 142 392 L 160 408 L 142 414" fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      </g>

      {/* đàn: thân nằm trên vai, cần chĩa ra phía trước gần như ngang, cuộn xoắn ngang tầm mũi.
          Tỉ lệ: thân ~ 60 %, cần + cuộn xoắn ~ 40 % chiều dài cây đàn. */}
      <g transform="translate(112 452) rotate(82) scale(1.35)">
        <path
          d="M 0 2 C -14 2 -20 -6 -20 -16 C -20 -26 -12 -28 -12 -38 C -12 -46 -17 -50 -16 -58 C -15 -68 -8 -74 0 -74 C 8 -74 15 -68 16 -58 C 17 -50 12 -46 12 -38 C 12 -28 20 -26 20 -16 C 20 -6 14 2 0 2 Z"
          fill="var(--c-mat-varnish)"
          stroke="var(--c-mat-edge)"
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
      </g>
      <line x1={206} y1={434} x2={278} y2={416} stroke="var(--c-mat-edge)" strokeWidth={9} strokeLinecap="round" />
      <line x1={206} y1={434} x2={278} y2={416} stroke="var(--c-mat-ebony)" strokeWidth={5.5} strokeLinecap="round" />
      <circle cx={288} cy={414} r={10} fill="var(--c-mat-varnish)" stroke="var(--c-mat-edge)" strokeWidth={2.2} />

      {/* đường ngang tầm mũi / cằm */}
      <line x1={162} y1={414} x2={380} y2={414} stroke="var(--c-accent)" strokeWidth={1.4} strokeDasharray="5 5" />
      <Label x={380} y={372} anchor="end" text="Cuộn xoắn" />
      <Leader from={[300, 384]} to={[290, 403]} />
      <Note x={380} y={474} anchor="end">
        ngang tầm mũi hoặc cằm
      </Note>
      <Note x={380} y={492} anchor="end">
        mặt hơi cúi về phía đàn
      </Note>
      <Note x={80} y={536} anchor="middle">
        vai
      </Note>
    </DiagramFrame>
  )
}
