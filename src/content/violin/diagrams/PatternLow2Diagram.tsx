import { PatternStrip } from './PatternStrip'

export function PatternLow2Diagram() {
  return (
    <PatternStrip
      title='Mẫu "2 thấp" trên dây La'
      desc="Dải cần đàn dây La nhìn từ trên xuống. Dây buông là La, ngón 1 là Si, ngón 2 là Đô tự nhiên chỉ cách ngón 1 nửa cung nên hai ngón 1 và 2 chạm sát nhau, ngón 3 là Rê cách ngón 2 một cung. Vị trí Đô thăng của mẫu 2 sát 3 được vẽ bằng vòng nét đứt có dấu nhân để đối chiếu."
      heading='Mẫu "2 thấp" (ngón 2 sát ngón 1) — dây La'
      fingers={[
        { finger: 0, semis: 0, letter: 'A', solfege: 'La' },
        { finger: 1, semis: 2, letter: 'B', solfege: 'Si' },
        { finger: 2, semis: 3, letter: 'C', solfege: 'Đô' },
        { finger: 3, semis: 5, letter: 'D', solfege: 'Rê' },
      ]}
      gaps={[
        { from: 0, to: 2, label: '1 cung', half: false },
        { from: 2, to: 3, label: '½', half: true },
        { from: 3, to: 5, label: '1 cung', half: false },
      ]}
      ghost={{ semis: 4, letter: 'C♯', solfege: 'Đô♯', caption: 'vị trí cũ (2 cao)' }}
      footer="Ngón 2 lùi sát ngón 1; ngón 1 và 3 không đổi chỗ"
    />
  )
}
