import type { Lesson } from '../types'

const PLAYER_TIP =
  'Hãy nghe mẫu ở chế độ "Nghe" trước, tập vài lượt với "Nhìn" để biết nốt nào hay lệch, rồi chuyển sang "Tự nghe" để tai tự lo. Nghỉ giữa các lượt, và dừng hẳn nếu tay hay cổ bị đau.'

export const stage5Lessons: Lesson[] = [
  {
    id: '5.1',
    stage: 5,
    title: 'Hợp âm rải là gì; La trưởng',
    minutes: 20,
    goals: [
      'Hiểu hợp âm rải (arpeggio) là các bậc 1 – 3 – 5 – 8 của âm giai.',
      'Chơi hợp âm rải La trưởng A4 – C♯5 – E5 – A5, lên và xuống.',
      'Chuẩn bị ngón và mức khuỷu tay trước khi vĩ tới, ở chỗ nhảy quãng ba và đổi dây.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Hợp âm rải là các nốt của một hợp âm được chơi lần lượt thay vì cùng lúc. Trong giọng trưởng, đó là bậc 1, 3, 5 và 8 của âm giai. Khác với âm giai (đi từng bước), hợp âm rải nhảy cách quãng, nên tay trái và tay phải phải chuẩn bị trước.',
      },
      {
        type: 'list',
        title: 'La trưởng: A4 – C♯5 – E5 – A5',
        items: [
          'A4: dây La buông (ngón 0).',
          'C♯5: dây La, ngón 2 ("2 sát 3", như Bài 3.2).',
          'E5: dây Mi buông (ngón 0).',
          'A5: dây Mi, ngón 3.',
        ],
      },
      { type: 'heading', text: 'Chuẩn bị trước khi vĩ tới' },
      {
        type: 'steps',
        items: [
          'Chơi A4 buông. Trong lúc nó còn vang, giữ ngón 2 sẵn sàng ngay phía trên chỗ C♯5, chưa chạm dây (chạm xuống lúc này sẽ đổi nốt đang vang).',
          'Đến lúc đổi nốt, đặt ngón 2 xuống đúng chỗ C♯5 rồi kéo. Ở cuối nốt C♯5, trước khi đổi vĩ, hạ khuỷu tay phải xuống mức dây Mi để vĩ sẵn sàng sang E5.',
          'Sang E5 buông. Trong lúc nó vang, giữ ngón 3 sẵn sàng phía trên chỗ A5, rồi đặt xuống đúng lúc đổi nốt.',
          'Đi xuống theo thứ tự ngược lại: nâng khuỷu tay phải lên mức dây La trước khi vĩ sang dây La, và luôn chuẩn bị ngón trước một nốt.',
        ],
      },
      {
        type: 'tip',
        title: 'Chuẩn bị là bí quyết',
        text: 'Khi chuyển dây, đừng đợi vĩ tới nơi mới nghĩ tới ngón và khuỷu tay. Tay nào cũng nên đi trước tiếng đàn một nhịp. Nghe cho hai nốt buông A4 và E5 thật sạch, đó là hai điểm tựa của tai.',
      },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'A4' },
        caption: 'Drone La (A4): nghe từng nốt của hợp âm rải so với nốt nền.',
      },
      {
        type: 'exercise',
        exerciseId: 'arp-a-major',
        caption: 'Hợp âm rải La trưởng, một quãng tám: lên rồi xuống. 60 BPM, chế độ Tự nghe.',
      },
      { type: 'tip', title: 'Về trình chơi', text: PLAYER_TIP },
    ],
    selfCheck: [
      { id: 'arp-defined', text: 'Tôi nói được hợp âm rải gồm những bậc nào của âm giai.' },
      { id: 'a-major-notes', text: 'Tôi chơi được A4 – C♯5 – E5 – A5 trên đúng dây và đúng ngón.' },
      { id: 'prepare-finger', text: 'Tôi giữ ngón sẵn sàng phía trên chỗ nốt kế tiếp và chỉ đặt xuống đúng lúc đổi nốt.' },
      { id: 'prepare-elbow', text: 'Khuỷu tay phải tới mức dây mới trước khi vĩ sang dây.' },
      { id: 'relaxed', text: 'Tay trái và vai vẫn thả lỏng khi nhảy quãng.' },
    ],
    practice: {
      text: 'Chơi chậm từng nốt với drone La, kiểm tra từng bước chuẩn bị. Sau đó chạy bài hợp âm rải ở 60 BPM, chế độ Tự nghe.',
      minutes: 10,
    },
    passCriteria: ['Tôi chạy bài "Hợp âm rải La trưởng (một quãng tám)" ở 60 BPM, chế độ Tự nghe, và đạt độ chính xác từ 70%.'],
  },
  {
    id: '5.2',
    stage: 5,
    title: 'Rê trưởng',
    minutes: 20,
    goals: [
      'Ôn lại âm giai Rê trưởng một quãng tám.',
      'Chơi hợp âm rải Rê trưởng D4 – F♯4 – A4 – D5.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Rê trưởng có hai dấu thăng (Fa♯ và Đô♯). Âm giai đi từ dây Rê buông sang dây La, còn hợp âm rải nhảy qua lại giữa hai dây đó. Hãy ôn âm giai trước để tai quen với giọng, rồi mới nhảy cách quãng.',
      },
      {
        type: 'exercise',
        exerciseId: 'scale-d-major-1oct',
        caption: 'Ôn âm giai Rê trưởng một quãng tám: lên rồi xuống. 60 BPM.',
      },
      {
        type: 'list',
        title: 'Rê trưởng: D4 – F♯4 – A4 – D5',
        items: [
          'D4: dây Rê buông.',
          'F♯4: dây Rê, ngón 2 ("2 sát 3").',
          'A4: dây La buông.',
          'D5: dây La, ngón 3. Nốt này cộng hưởng với dây Rê buông: nghe dây Rê rung theo.',
        ],
      },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'D4' },
        caption: 'Drone Rê (D4): hợp âm rải bắt đầu và kết thúc ở nốt nền.',
      },
      {
        type: 'exercise',
        exerciseId: 'arp-d-major',
        caption: 'Hợp âm rải Rê trưởng, một quãng tám. 60 BPM, chế độ Tự nghe.',
      },
      {
        type: 'warning',
        title: 'Đừng vội',
        text: 'Nếu bài tập khiến tay hay cổ căng, hãy hạ tempo xuống 40 BPM. Nhảy quãng chính xác quan trọng hơn nhanh.',
      },
    ],
    selfCheck: [
      { id: 'd-scale-ok', text: 'Tôi chơi lại được âm giai Rê trưởng với Fa♯ và Đô♯ đúng chỗ.' },
      { id: 'd-arp-notes', text: 'Tôi chơi được D4 – F♯4 – A4 – D5 trên đúng dây và ngón.' },
      { id: 'd5-resonance', text: 'Tôi nghe dây Rê buông rung theo khi D5 đúng cao độ.' },
      { id: 'd-prepare', text: 'Tôi chuẩn bị ngón và khuỷu tay trước khi đổi dây.' },
    ],
    practice: {
      text: 'Chơi âm giai Rê trưởng, rồi hợp âm rải Rê trưởng, mỗi bài hai lượt ở 60 BPM với drone Rê.',
      minutes: 10,
    },
    passCriteria: ['Tôi chạy bài "Hợp âm rải Rê trưởng (một quãng tám)" ở 60 BPM, chế độ Tự nghe, và đạt độ chính xác từ 70%.'],
  },
  {
    id: '5.3',
    stage: 5,
    title: 'Sol trưởng hai quãng tám',
    minutes: 25,
    goals: [
      'Chơi hợp âm rải Sol trưởng G3 – B3 – D4 – G4 – B4 – D5 – G5 qua cả bốn dây.',
      'Biết mỗi nốt dùng ngón nào trên dây nào, kể cả "2 thấp" ở dây Mi.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Hợp âm rải Sol trưởng đi qua cả bốn dây, từ Sol buông trầm nhất đến Sol cao trên dây Mi. Vì nhảy quãng giữa các dây, đây là bài tập tốt nhất để luyện chuẩn bị ngón và mức khuỷu tay.',
      },
      {
        type: 'list',
        title: 'Ngón tay trên từng dây',
        items: [
          'Dây Sol: 0 (G3) và ngón 2 (B3).',
          'Dây Rê: 0 (D4) và ngón 3 (G4).',
          'Dây La: ngón 1 (B4) và ngón 3 (D5).',
          'Dây Mi: ngón 2 "thấp" (G5), vì Sol trưởng dùng Sol tự nhiên trên dây Mi.',
        ],
      },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'G3' },
        caption: 'Drone Sol (G3). Các nốt G4 và G5 là quãng tám của nốt nền: hãy nghe chúng hoà vào.',
      },
      {
        type: 'exercise',
        exerciseId: 'arp-g-major-2oct',
        caption: 'Hợp âm rải Sol trưởng hai quãng tám, lên rồi xuống. 60 BPM, chế độ Tự nghe.',
      },
      {
        type: 'tip',
        title: 'Chia nhỏ ra',
        text: 'Nếu khó, tập từng nửa: G3 – B3 – D4 – G4 trước, rồi G4 – B4 – D5 – G5, sau đó mới nối. Đi xuống chậm hơn đi lên cũng không sao.',
      },
      {
        type: 'warning',
        title: 'Dây Mi',
        text: 'Trên dây Mi, kéo vĩ đều với đủ sức nặng và điểm tiếp xúc ổn định, tránh chạm sang dây La. Đừng ép ngón 2 thấp xuống quá mạnh.',
      },
    ],
    selfCheck: [
      { id: 'g-arp-fingering', text: 'Tôi nói được ngón và dây của từng nốt trong hợp âm rải Sol trưởng.' },
      { id: 'g-arp-two-octaves', text: 'Tôi chơi được hai quãng tám, lên và xuống, mà không dừng vĩ.' },
      { id: 'g-g5-natural', text: 'Tôi đặt đúng Sol tự nhiên trên dây Mi bằng ngón 2 thấp.' },
      { id: 'g-arp-relaxed', text: 'Vai và cổ vẫn thả lỏng khi nhảy dây.' },
    ],
    practice: {
      text: 'Tập từng nửa với drone Sol, rồi nối lại. Chạy bài ở 60 BPM, chế độ Tự nghe, nghỉ giữa các lượt.',
      minutes: 12,
    },
    passCriteria: ['Tôi chạy bài "Hợp âm rải Sol trưởng (hai quãng tám)" ở 60 BPM, chế độ Tự nghe, và đạt độ chính xác từ 70%.'],
  },
  {
    id: '5.4',
    stage: 5,
    title: 'Đô trưởng một quãng tám',
    minutes: 25,
    goals: [
      'Chơi âm giai Đô trưởng C4 → C5 và hợp âm rải C4 – E4 – G4 – C5.',
      'Dùng "2 thấp" trên dây Rê lần đầu (Fa tự nhiên).',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Đô trưởng không có dấu thăng hay giáng nào. Điều đó nghe đơn giản, nhưng trên violin nó lại đòi hỏi "2 thấp" ở dây Rê (Fa tự nhiên) và dây La (Đô tự nhiên), và ngón 3 trên dây Sol cho nốt Đô thấp nhất.',
      },
      {
        type: 'list',
        title: 'Ngón tay của âm giai Đô trưởng',
        items: [
          'Dây Sol: ngón 3 (C4).',
          'Dây Rê: 0, 1, 2 thấp, 3 (D4, E4, F4, G4). Fa tự nhiên nằm sát ngón 1.',
          'Dây La: 0, 1, 2 thấp (A4, B4, C5).',
        ],
      },
      {
        type: 'diagram',
        id: 'pattern-low2',
        caption: 'Mẫu "2 thấp" (ngón 2 sát ngón 1). Trên dây Rê nó cho Fa tự nhiên (F4); trên dây La, Đô tự nhiên (C5).',
      },
      {
        type: 'exercise',
        exerciseId: 'scale-c-major-1oct',
        caption: 'Âm giai Đô trưởng một quãng tám, lên rồi xuống. 60 BPM, chế độ Tự nghe.',
      },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'C4' },
        caption: 'Drone Đô (C4). Nghe Fa (F4) và Si (B4) so với nốt nền để chắc cao độ.',
      },
      {
        type: 'exercise',
        exerciseId: 'arp-c-major',
        caption: 'Hợp âm rải Đô trưởng C4 – E4 – G4 – C5. 60 BPM, chế độ Tự nghe.',
      },
      {
        type: 'tip',
        title: 'Tai dẫn đường',
        text: 'Nếu Fa nghe cao quá hoặc thấp quá, hãy so nó với drone Đô, hoặc với dây La buông (Fa và La cách nhau một quãng ba trưởng, nghe hoà khi đúng). Cao độ đúng nghe "ngồi" vững cùng nốt nền.',
      },
    ],
    selfCheck: [
      { id: 'c-fingering', text: 'Tôi nói được ngón và dây của từng nốt trong âm giai Đô trưởng.' },
      { id: 'c-f-natural', text: 'Tôi đặt đúng Fa tự nhiên trên dây Rê bằng ngón 2 thấp.' },
      { id: 'c-arp-notes', text: 'Tôi chơi được C4 – E4 – G4 – C5 trên đúng dây và ngón.' },
      { id: 'c-relaxed', text: 'Tay trái vẫn thả lỏng, ngón cái không bóp cần.' },
    ],
    practice: {
      text: 'Tập âm giai Đô trưởng với drone Đô rồi hợp âm rải, mỗi bài hai lượt ở 60 BPM.',
      minutes: 12,
    },
    passCriteria: [
      'Tôi chạy bài "Âm giai Đô trưởng, một quãng tám" ở 60 BPM, chế độ Tự nghe, và đạt độ chính xác từ 70%.',
      'Tôi chạy bài "Hợp âm rải Đô trưởng (một quãng tám)" với độ chính xác từ 70%.',
    ],
  },
  {
    id: '5.5',
    stage: 5,
    title: 'Vòng âm giai hằng ngày',
    minutes: 20,
    goals: [
      'Biết một cách tập âm giai gồm bốn bước, từ nốt dài đến luyến bốn.',
      'Chọn mỗi ngày một giọng và nghe cộng hưởng của dây buông.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Âm giai là bài tập hằng ngày của hầu hết người chơi violin. Giá trị của nó nằm ở cách bạn tập: cùng một âm giai, bốn cách vĩ khác nhau cho bốn mục đích khác nhau.',
      },
      {
        type: 'steps',
        title: 'Vòng bốn bước',
        items: [
          'Nốt dài với drone: mỗi nốt một đường vĩ chậm (nốt trắng), nghe nốt hoà vào nốt nền.',
          'Nốt đen: mỗi nốt một đường vĩ, xuống và lên luân phiên, đều tay.',
          'Luyến hai: hai nốt trong một đường vĩ.',
          'Luyến bốn: bốn nốt trong một đường vĩ, chia đều vĩ cho các nốt.',
        ],
      },
      {
        type: 'exercise',
        exerciseId: 'scale-a-major-1oct',
        caption: 'Bước 1: âm giai La trưởng bằng nốt dài (nốt trắng). Dùng drone La.',
      },
      {
        type: 'exercise',
        exerciseId: 'scale-a-major-1oct-quarters',
        caption: 'Bước 2: âm giai La trưởng bằng nốt đen, mỗi nốt một đường vĩ.',
      },
      {
        type: 'exercise',
        exerciseId: 'scale-a-major-1oct-slur2',
        caption: 'Bước 3: âm giai La trưởng, luyến hai nốt một đường vĩ.',
      },
      {
        type: 'exercise',
        exerciseId: 'scale-a-major-1oct-slur4',
        caption: 'Bước 4: âm giai La trưởng, luyến bốn nốt một đường vĩ.',
      },
      {
        type: 'tip',
        title: 'Mỗi ngày một giọng',
        text: 'Hôm nay La trưởng, mai Rê trưởng, ngày kia Sol trưởng, rồi Đô trưởng. Buổi tập hằng ngày của Virtuosolo luân phiên giọng giúp bạn.',
      },
      {
        type: 'tip',
        title: 'Cộng hưởng dây buông',
        text: 'Khi nốt Sol, Rê, La hoặc Mi của âm giai đúng cao độ, dây buông cùng tên khẽ rung theo và tiếng đàn vang lên. Hãy lắng nghe sự cộng hưởng đó như một người kiểm tra cao độ miễn phí.',
      },
      { type: 'tip', title: 'Về trình chơi', text: PLAYER_TIP },
    ],
    selfCheck: [
      { id: 'cycle-four-steps', text: 'Tôi nói được bốn bước của vòng âm giai.' },
      { id: 'slur-bow-even', text: 'Ở luyến hai và luyến bốn, tôi chia đều vĩ cho các nốt và vĩ không dừng.' },
      { id: 'resonance-heard', text: 'Tôi nghe thấy dây buông cùng tên rung theo khi nốt tương ứng đúng cao độ (ở La trưởng: La, Mi, Rê).' },
      { id: 'one-key-a-day', text: 'Tôi biết mỗi ngày tập một giọng và nhớ giọng hôm nay.' },
    ],
    practice: {
      text: 'Tập âm giai La trưởng qua cả bốn bước, với drone La. Mỗi bước hai lượt, nghỉ và thả lỏng giữa các lượt.',
      minutes: 12,
    },
    passCriteria: ['Tôi chạy bài "Âm giai La trưởng, một quãng tám — luyến 2" ở 60 BPM, chế độ Tự nghe, và đạt độ chính xác từ 70%.'],
  },
]
