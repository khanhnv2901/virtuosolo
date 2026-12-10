/** Giáo trình tiếng Việt. Nạp bằng import động (chunk riêng) — bản tiếng Anh cũng vậy, nên không bản nào kéo theo bản kia. */
import type { Lesson, Stage } from '../types'
import { exerciseTextVi } from './exercises'
import { stage0Lessons } from './stage0'
import { stage1Lessons } from './stage1'
import { stage2Lessons } from './stage2'
import { stage3Lessons } from './stage3'
import { stage4Lessons } from './stage4'
import { stage5Lessons } from './stage5'
import { stage6Lessons } from './stage6'
import { stage7Lessons } from './stage7'

export const stagesVi: readonly Stage[] = [
  { id: 0, title: 'Làm quen với cây đàn', summary: 'Gọi tên các bộ phận, chuẩn bị đàn và vĩ, lên dây an toàn.' },
  { id: 1, title: 'Tư thế và tiếng đàn đầu tiên', summary: 'Đứng, ngồi, đặt đàn lên vai, gảy dây buông — chưa dùng vĩ.' },
  { id: 2, title: 'Cây vĩ', summary: 'Cầm vĩ, kéo ra tiếng sạch trên dây buông, bốn dây và tiết tấu cơ bản.' },
  {
    id: 3,
    title: 'Ngón tay trái',
    summary: 'Mẫu ngón "2 sát 3", La trưởng và Rê trưởng một quãng tám, những giai điệu đầu tiên.',
  },
  {
    id: 4,
    title: 'Mẫu ngón "2 thấp" và luyến',
    summary: 'Sol trưởng hai quãng tám, luyến (slur) và ngón 4.',
  },
  {
    id: 5,
    title: 'Âm giai và hợp âm rải',
    summary: 'Hợp âm rải La, Rê, Sol, Đô trưởng, vòng âm giai hằng ngày và kho giai điệu mở rộng.',
  },
  {
    id: 6,
    title: 'Thế 3 và đổi thế',
    summary: 'Thế tay thứ ba trên dây La và dây Rê, đổi thế trên một ngón, âm giai và giai điệu ở thế 3.',
  },
  {
    id: 7,
    title: 'Rung ngón',
    summary: 'Rung từ cổ tay: động tác không đàn, trên đàn ở thế 3, nhịp rung đều theo metronome, rồi rung liên tục và trong giai điệu. Có Máy đo rung ngón.',
  },
  {
    id: 8,
    title: 'Thêm giọng và giai điệu',
    summary: 'Thêm giọng và giai điệu mới đang được chuẩn bị.',
    comingSoon: true,
  },
]

export const lessonsVi: readonly Lesson[] = [...stage0Lessons, ...stage1Lessons, ...stage2Lessons, ...stage3Lessons, ...stage4Lessons, ...stage5Lessons, ...stage6Lessons, ...stage7Lessons]

export { exerciseTextVi }
