import { DiagramFrame, DoubleStroke, Label, Leader, NumberBadge, Note } from './common'

/** Khung tay trái nhìn từ bên cạnh: cẳng tay – cổ tay thẳng, ngón cái phía dưới cần, ngón cong phía trên dây. */
export function LeftHandFrameDiagram() {
  return (
    <DiagramFrame
      width={400}
      height={330}
      maxWidth={440}
      title="Khung tay trái"
      desc="Bàn tay trái nhìn từ bên cạnh, cần đàn nằm ngang phía trên. Cẳng tay và cổ tay nằm trên một đường thẳng chếch lên. Ngón cái nằm phía dưới cần đàn, đối diện khoảng giữa ngón trỏ và ngón giữa, rất lỏng. Bốn ngón cong như móc, đầu ngón rơi xuống dây theo phương thẳng đứng. Khuỷu tay nằm dưới thân đàn, không kẹp vào người."
    >
      <Note x={200} y={16} anchor="middle" size={13.5} weight={600} fill="var(--c-ink)">
        Khung tay trái nhìn từ bên cạnh
      </Note>

      {/* cần đàn + dây */}
      <rect x={110} y={100} width={270} height={16} rx={6} fill="var(--c-line)" stroke="var(--c-ink-soft)" strokeWidth={1.8} />
      <line x1={110} y1={99} x2={380} y2={99} stroke="var(--c-ink-soft)" strokeWidth={2.4} />
      <Note x={380} y={134} anchor="end" size={13}>
        về phía thân đàn →
      </Note>

      {/* cẳng tay, cổ tay thẳng */}
      <DoubleStroke d="M 30 292 L 98 214" width={30} />
      <DoubleStroke d="M 98 214 L 152 152" width={34} />
      <line x1={14} y1={310} x2={190} y2={108} stroke="var(--c-ink-soft)" strokeOpacity={0.7} strokeWidth={1.2} strokeDasharray="4 4" />
      {/* ngón cái phía dưới cần */}
      <DoubleStroke d="M 150 156 C 168 146 180 136 186 120" width={12} />
      {/* các ngón cong từ trên */}
      <DoubleStroke d="M 164 146 L 182 118 C 196 96 214 74 232 72 C 240 71 246 76 246 86 L 246 97" width={11} />
      <DoubleStroke d="M 176 150 L 200 124 C 216 104 250 82 270 80 C 278 80 282 86 282 96 L 282 97" width={11} />

      <Leader from={[40, 56]} to={[238, 92]} via={[130, 56]} />
      <Label x={40} y={46} text="ngón cong, bấm bằng đầu ngón" />
      <NumberBadge cx={246} cy={86} n={1} r={9} />
      <NumberBadge cx={282} cy={92} n={2} r={9} />

      <Leader from={[236, 172]} to={[188, 120]} via={[236, 150]} />
      <Label x={216} y={186} text="ngón cái lỏng," />
      <Label x={216} y={206} text="đối diện ngón 1–2" />

      <Leader from={[34, 224]} to={[120, 190]} />
      <Label x={14} y={236} text="cổ tay thẳng" />

      <Leader from={[150, 290]} to={[40, 288]} />
      <Label x={155} y={296} text="khuỷu tay dưới thân đàn" />

      <Note x={200} y={322} anchor="middle" size={13}>
        Tay nhẹ như cầm quả trứng, không bóp cần đàn
      </Note>
    </DiagramFrame>
  )
}
