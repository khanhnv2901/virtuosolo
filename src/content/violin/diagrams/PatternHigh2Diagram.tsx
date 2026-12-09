import { PatternStrip } from './PatternStrip'

export function PatternHigh2Diagram() {
  return (
    <PatternStrip
      title='Mẫu ngón "2 sát 3" trên dây La'
      desc="Dải cần đàn dây La nhìn từ trên xuống. Dây buông là La, ngón 1 là Si cách một cung, ngón 2 là Đô thăng cách thêm một cung, ngón 3 là Rê chỉ cách ngón 2 nửa cung nên hai ngón 2 và 3 chạm sát nhau."
      heading='Mẫu "2 sát 3" (ngón 2 cao) — dây La'
      fingers={[
        { finger: 0, semis: 0, letter: 'A', solfege: 'La' },
        { finger: 1, semis: 2, letter: 'B', solfege: 'Si' },
        { finger: 2, semis: 4, letter: 'C♯', solfege: 'Đô♯' },
        { finger: 3, semis: 5, letter: 'D', solfege: 'Rê' },
      ]}
      gaps={[
        { from: 0, to: 2, label: '1 cung', half: false },
        { from: 2, to: 4, label: '1 cung', half: false },
        { from: 4, to: 5, label: '½', half: true },
      ]}
      footer="Ngón 2 và ngón 3 chạm sát nhau"
    />
  )
}
