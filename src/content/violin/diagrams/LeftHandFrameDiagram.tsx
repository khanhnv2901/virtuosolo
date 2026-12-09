import { DiagramFrame, DoubleStroke, Leader, NumberBadge, Note } from './common'

/**
 * Khung tay trái nhìn từ bên cạnh. Thân đàn ở bên trái, cần đàn nằm ngang; cẳng tay và bàn tay nằm trên một đường
 * thẳng từ khuỷu (dưới thân đàn) lên cổ tay; ngón cái là một hình riêng ở dưới cần, đối diện ngón 1–2;
 * hai ngón cong từ trên rơi xuống dây. Nhãn nằm ở lề bên phải / phía dưới, nối bằng đường mảnh tới đúng bộ phận.
 */
export function LeftHandFrameDiagram() {
  return (
    <DiagramFrame
      width={400}
      height={350}
      maxWidth={440}
      title="Khung tay trái"
      desc="Bàn tay trái nhìn từ bên cạnh. Thân đàn ở bên trái, cần đàn nằm ngang phía trên. Khuỷu tay nằm dưới thân đàn; cẳng tay và cổ tay nằm trên một đường thẳng nét đứt chếch lên tới bàn tay. Ngón cái là một hình riêng nằm dưới cần đàn, đầu ngón cái chạm nhẹ vào cần, đối diện khoảng giữa ngón 1 và ngón 2, rất lỏng. Ngón 1 và ngón 2 cong, đầu ngón rơi xuống dây theo phương thẳng đứng từ phía trên."
    >
      <Note x={200} y={16} anchor="middle" size={15.2} weight={600} fill="var(--c-ink)">
        Khung tay trái nhìn từ bên cạnh
      </Note>

      {/* thân đàn (trái), cần đàn, dây */}
      <ellipse cx={58} cy={118} rx={50} ry={58} fill="var(--c-mat-varnish)" stroke="var(--c-mat-edge)" strokeWidth={2.2} />
      <Note x={58} y={118} anchor="middle" size={15.2} weight={700} fill="var(--c-mat-hair)">
        thân đàn
      </Note>
      <rect x={104} y={102} width={156} height={15} rx={6} fill="var(--c-mat-stick)" stroke="var(--c-mat-edge)" strokeWidth={2} />
      <line x1={104} y1={101} x2={260} y2={101} stroke="var(--c-ink-soft)" strokeWidth={2.2} />

      {/* cẳng tay → cổ tay → bàn tay: một đường thẳng từ khuỷu */}
      <DoubleStroke d="M 62 262 L 176 188" width={30} />
      <ellipse cx={208} cy={166} rx={38} ry={26} transform="rotate(-32 208 166)" fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2.6} />
      <line x1={36} y1={278} x2={236} y2={148} stroke="var(--c-ink-soft)" strokeWidth={1.4} strokeDasharray="5 5" />
      <circle cx={62} cy={262} r={13} fill="var(--c-accent)" stroke="var(--c-surface)" strokeWidth={2} />

      {/* ngón cái: hình riêng dưới cần, đầu ngón chạm cần, đối diện ngón 1–2 */}
      <DoubleStroke d="M 214 184 C 232 172 246 150 252 124" width={15} />
      <circle cx={252} cy={120} r={8} fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2.4} />

      {/* ngón 1 và 2: cong từ trên, đầu ngón rơi xuống dây */}
      <DoubleStroke d="M 196 148 C 202 126 218 108 238 98" width={12} />
      <DoubleStroke d="M 218 152 C 232 130 252 110 272 98" width={12} />
      <NumberBadge cx={236} cy={76} n={1} r={11} />
      <NumberBadge cx={272} cy={76} n={2} r={11} />

      {/* nhãn ở lề, đường nối mảnh tới đúng bộ phận */}
      <Leader from={[288, 100]} to={[276, 100]} />
      <Note x={292} y={96} size={15.2} fill="var(--c-ink)" weight={600}>
        ngón cong,
      </Note>
      <Note x={292} y={114} size={15.2} fill="var(--c-ink)" weight={600}>
        bấm đầu ngón
      </Note>

      <Leader from={[288, 166]} to={[258, 134]} />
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

      <Note x={200} y={338} anchor="middle" size={15.2}>
        Tay nhẹ như cầm quả trứng, không bóp cần
      </Note>
    </DiagramFrame>
  )
}
