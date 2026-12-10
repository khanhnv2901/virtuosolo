import { t } from '../../../i18n'
import { DiagramFrame, Label, Leader, Note } from './common'
import { Engraving } from './engraving'

/** Bản khắc Spohr (1832) đặt ở (10, 30), rộng 380; các điểm mốc dưới đây theo toạ độ viewBox. */
const MARKS = {
  fingers: [112, 86],
  thumb: [122, 146],
  wrist: [172, 180],
  body: [272, 92],
} as const

export function LeftHandFrameDiagram() {
  const d = t.diagrams.leftHandFrame
  return (
    <DiagramFrame width={400} height={384} maxWidth={440} title={d.title} desc={d.desc}>
      <Note x={200} y={14} anchor="middle" size={15.2} weight={600} fill="var(--c-ink)">
        {d.heading}
      </Note>
      <Engraving id="spohrLeftArm" x={10} y={30} width={380} />

      <Leader from={[84, 62]} to={MARKS.fingers} />
      <Label x={6} y={44} text={d.fingers1} />
      <Label x={6} y={62} text={d.fingers2} />

      <Leader from={[248, 50]} to={MARKS.body} />
      <Label x={252} y={46} text={d.body} />

      <Leader from={[84, 262]} to={MARKS.thumb} />
      <Label x={6} y={274} text={d.thumb1} />
      <Label x={6} y={292} text={d.thumb2} />

      <Leader from={[196, 262]} to={MARKS.wrist} />
      <Label x={196} y={274} text={d.wrist} />

      <Note x={200} y={326} anchor="middle">
        {d.note1}
      </Note>
      <Note x={200} y={346} anchor="middle">
        {d.note2}
      </Note>
      <Note x={400} y={374} anchor="end" size={12}>
        {d.source}
      </Note>
    </DiagramFrame>
  )
}
