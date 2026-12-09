import type { Lesson } from '../types'

const PLAYER_TIP =
  'Trình chơi có ba chế độ phản hồi. "Nghe" để máy đàn mẫu cho bạn nghe trước. "Nhìn" hiện kim lệch cent trực tiếp. "Tự nghe" ẩn mọi dấu hiệu đúng sai lúc chơi, chỉ cho xem báo cáo sau khi dừng. Hãy nghe mẫu trước, tập vài lượt với "Nhìn", rồi chuyển sang "Tự nghe" để tai tự lo, đó mới là mục tiêu.'

export const stage3Lessons: Lesson[] = [
  {
    id: '3.1',
    stage: 3,
    title: 'Đặt ngón tay đầu tiên',
    minutes: 20,
    goals: [
      'Đặt ngón 1 trên dây La để ra nốt Si (B4), cách dây buông một cung.',
      'Bấm bằng đầu ngón cong, vừa đủ lực để dây chạm mặt phím, không bóp cần đàn.',
      'Tìm vị trí bằng tai (với drone La) trước, rồi mới kiểm tra bằng tuner.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Từ bài này, tay trái bắt đầu làm việc. Chuyện cần nhớ nhất: mọi thứ vẫn phải nhẹ và thả lỏng như ở Bài 1.4. Ngón tay chỉ là người chạm khẽ lên dây, không phải người ấn xuống.',
      },
      { type: 'heading', text: 'Chuẩn bị bàn tay' },
      {
        type: 'steps',
        items: [
          'Cắt móng tay trái thật ngắn. Móng dài làm ngón không bấm được bằng đầu ngón và dây không chạm sát mặt phím.',
          'Đặt đàn lên vai như Bài 1.2, tay trái thả lỏng như Bài 1.4: cổ tay thẳng, ngón cái đối diện khoảng ngón trỏ, khuỷu tay ở dưới thân đàn.',
          'Cong các ngón như đang cầm một quả trứng nhỏ. Ngón sẽ rơi xuống dây theo phương thẳng đứng, bấm bằng phần thịt gần đầu ngón.',
        ],
      },
      {
        type: 'diagram',
        id: 'left-hand-frame',
        caption: 'Khung tay trái: cổ tay thẳng, ngón cái lỏng phía dưới cần, các ngón cong rơi xuống dây từ phía trên.',
      },
      {
        type: 'warning',
        title: 'Không bóp cần đàn',
        text: 'Lực bấm chỉ cần vừa đủ để dây chạm mặt phím. Nếu ngón cái ép vào cần để "đối lực" với ngón bấm, bàn tay sẽ nhanh mỏi và cứng. Nếu thấy tay run, đau hay chuột rút, hãy dừng, rũ tay và nghỉ ít nhất một phút.',
      },
      {
        type: 'tool',
        tool: 'mirror',
        preset: { guide: 'side' },
        caption:
          'Đứng nghiêng trước camera: đường ngang giúp bạn thấy đàn có giữ ngang không, và đường dọc cho thấy lưng và cổ có thẳng không khi ngón tay trái bắt đầu làm việc. Quay vài giây để xem lại cổ tay và khuỷu tay.',
      },
      { type: 'heading', text: 'Ngón 1 trên dây La' },
      {
        type: 'p',
        text: 'Đặt ngón 1 lên dây La, ở chỗ cách dây buông một cung (hai nửa cung), ra nốt Si (B4). Đây là ngón đầu tiên của mẫu ngón "2 sát 3": dây buông, ngón 1 cách một cung, ngón 1 đến ngón 2 thêm một cung, còn ngón 2 và ngón 3 chạm sát nhau, chỉ cách nửa cung. Hôm nay ta mới làm quen với ngón 1.',
      },
      {
        type: 'diagram',
        id: 'pattern-high2',
        caption: 'Mẫu "2 sát 3" trên dây La. Hôm nay chỉ cần chú ý dây buông La và ngón 1 (Si). Hai ngón sau sẽ đến ở bài 3.2.',
      },
      {
        type: 'tip',
        title: 'Băng dán đánh dấu: tuỳ chọn và chỉ tạm thời',
        text: 'Nếu bạn muốn, có thể dán một mảnh băng nhỏ lên mặt phím chỗ ngón 1 để làm điểm tựa mắt trong vài tuần đầu. Hãy coi đó là chiếc nạng: mục tiêu là bỏ nó đi và để tai dẫn đường. Bạn không bắt buộc phải dùng.',
      },
      { type: 'heading', text: 'Tìm bằng tai, kiểm tra bằng tuner' },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'A4' },
        caption: 'Bật drone La. Hãy kéo dây La buông cạnh nốt nền, nghe hai âm hoà vào nhau, rồi đặt ngón 1 và nghe nốt Si.',
      },
      {
        type: 'steps',
        title: 'Cách luyện',
        items: [
          'Gảy hoặc kéo nhẹ dây La buông, nghe kỹ cao độ của nó.',
          'Đặt ngón 1 lên dây, kéo nốt dài, nghe nốt Si. Si cao hơn La một cung; nếu thấy nó vẫn gần La quá hay vọt gần Đô♯ quá thì trượt ngón nhẹ lên xuống đến chỗ tai thấy đúng.',
          'Đến lúc này mới nhìn tuner để kiểm tra. Tuner chỉ để xác nhận, không dẫn tay bạn.',
          'Nhấc ngón lên, kéo lại dây La buông, rồi đặt lại ngón 1. Lặp lại vài lần để tay nhớ chỗ.',
        ],
      },
      {
        type: 'tool',
        tool: 'tuner',
        preset: { feedback: 'self' },
        caption: 'Tuner ở chế độ "Tự nghe": đoán nốt trước, kéo xong rồi mới xem kết quả.',
      },
      { type: 'heading', text: 'Bài tập La – Si luân phiên' },
      { type: 'p', text: PLAYER_TIP },
      {
        type: 'exercise',
        exerciseId: 'a-string-a-b',
        caption: 'Dây La buông và ngón 1 luân phiên (La – Si), tốc độ chậm có metronome.',
      },
      {
        type: 'tip',
        title: 'Thả vai, thả ngón cái',
        text: 'Giữa các lượt, hạ đàn xuống, nhún vai rồi thả, lắc nhẹ bàn tay trái. Nếu vai bạn đang nhích lên, hãy thả nó xuống trước khi tập tiếp.',
      },
    ],
    selfCheck: [
      { id: 'nails-short', text: 'Móng tay trái của tôi đã được cắt ngắn.' },
      { id: 'finger-curved', text: 'Ngón 1 cong, bấm bằng phần đầu ngón, không bẹt.' },
      { id: 'thumb-loose', text: 'Ngón cái trái vẫn lỏng, không bóp cần đàn.' },
      { id: 'wrist-straight', text: 'Cổ tay trái thẳng, khuỷu tay ở dưới thân đàn.' },
      { id: 'find-by-ear', text: 'Tôi tìm nốt Si bằng tai (với drone La) trước khi nhìn tuner.' },
      { id: 'relax-breaks', text: 'Tôi đã nghỉ và rũ tay giữa các lượt tập.' },
    ],
    practice: {
      text: 'Mỗi ngày: bật drone La, kéo La buông rồi đặt ngón 1 ra Si, giữ mỗi nốt vài nhịp, lặp khoảng mười lần chậm rãi, nghỉ giữa các lượt. Sau đó chạy bài "La – Si luân phiên" ở 60 BPM.',
      minutes: 10,
    },
    passCriteria: [
      'Tôi chạy bài "Dây La: La – Si luân phiên" ở 60 BPM, chế độ "Tự nghe", với độ chính xác từ 70% trở lên (nốt "chuẩn" và "gần" tính theo ngưỡng cent trong Cài đặt).',
      'Tay trái tôi thả lỏng suốt bài, không đau, không bóp cần.',
    ],
  },
  {
    id: '3.2',
    stage: 3,
    title: 'Ngón 2 và ngón 3 trên dây La',
    minutes: 20,
    goals: [
      'Đặt ngón 2 ra Đô♯ (C♯5) và ngón 3 ra Rê (D5) trên dây La.',
      'Giữ các ngón dưới khi đặt ngón trên.',
      'Kiểm tra ngón 3 bằng cộng hưởng với dây Rê buông.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Giờ ta thêm hai ngón nữa cho đủ mẫu "2 sát 3". Nhớ quy tắc: ngón 1 đến ngón 2 cách một cung, nhưng ngón 2 và ngón 3 sát nhau, chỉ nửa cung, nên khi bấm hai ngón này gần như chạm nhau.',
      },
      {
        type: 'diagram',
        id: 'pattern-high2',
        caption: 'Dây La: La (0), Si (1), Đô♯ (2), Rê (3). Giữa ngón 2 và ngón 3 chỉ nửa cung nên hai ngón chạm nhau.',
      },
      { type: 'heading', text: 'Giữ ngón dưới khi đặt ngón trên' },
      {
        type: 'steps',
        items: [
          'Đặt ngón 1 ra Si như bài trước và giữ nó trên dây.',
          'Đặt thêm ngón 2 ra Đô♯, sát ngón 1 hơn là cách xa. Ngón 1 vẫn nằm trên dây.',
          'Đặt thêm ngón 3 ra Rê, chạm sát ngón 2. Cả ba ngón cùng nằm trên dây.',
          'Khi đi xuống, nhấc từng ngón từ trên xuống: ngón 3, rồi ngón 2, rồi ngón 1 về La buông.',
        ],
      },
      {
        type: 'tip',
        title: 'Vì sao giữ ngón?',
        text: 'Các ngón đã bấm là mốc cho ngón kế tiếp, và tay giữ nguyên khung nên không phải tìm lại từ đầu mỗi lần. Đồng thời ngón nào cũng cong, rơi thẳng xuống dây.',
      },
      { type: 'heading', text: 'Kiểm tra Rê bằng cộng hưởng' },
      {
        type: 'p',
        text: 'Rê (D5) trên dây La cao hơn dây Rê buông đúng một quãng tám. Khi bạn kéo Rê đúng, dây Rê buông (không chạm) sẽ rung theo và tiếng đàn vang hẳn lên. Nếu Rê chưa đúng, sự cộng hưởng này yếu hẳn đi. Đó là một cách kiểm tra bằng tai miễn phí, không cần tuner.',
      },
      { type: 'heading', text: 'Bài tập 0 – 1 – 2 – 3 – 2 – 1 – 0' },
      { type: 'p', text: PLAYER_TIP },
      {
        type: 'exercise',
        exerciseId: 'a-string-0123',
        caption: 'Dây La lên xuống bốn ngón rồi nhịp chậm hơn. Có một dấu lặng để bạn thả lỏng tay.',
      },
      {
        type: 'warning',
        title: 'Mỏi thì nghỉ',
        text: 'Nếu ngón 3 hoặc cổ tay mỏi, hãy dừng, thả tay xuống, xoay cổ tay vài vòng rồi mới tập tiếp. Không cố bấm mạnh hơn để "cho đúng".',
      },
    ],
    selfCheck: [
      { id: 'keep-fingers', text: 'Khi đặt ngón 3, ngón 1 và ngón 2 vẫn nằm trên dây.' },
      { id: 'two-three-touch', text: 'Ngón 2 và ngón 3 chạm sát nhau (nửa cung).' },
      { id: 'one-two-gap', text: 'Giữa ngón 1 và ngón 2 có khoảng cách một cung rõ ràng.' },
      { id: 'resonance-d5', text: 'Khi Rê (ngón 3) đúng, tôi nghe dây Rê buông rung theo, tiếng đàn vang lên.' },
      { id: 'no-squeeze', text: 'Tay tôi không bóp cần đàn, ngón cái vẫn lỏng.' },
    ],
    practice: {
      text: 'Bật drone La, kéo chậm La – Si – Đô♯ – Rê rồi đi xuống, mỗi nốt giữ ba bốn nhịp, nghe cho từng nốt tròn. Sau đó chạy bài "0 – 1 – 2 – 3 – 2 – 1 – 0" ở 60 BPM.',
      minutes: 10,
    },
    passCriteria: [
      'Tôi chạy bài "Dây La: 0 – 1 – 2 – 3 – 2 – 1 – 0" ở 60 BPM, chế độ "Tự nghe", với độ chính xác từ 70% trở lên.',
      'Tôi nghe được dây Rê buông rung khi kéo Rê (ngón 3) đúng cao độ.',
    ],
  },
  {
    id: '3.3',
    stage: 3,
    title: 'Cùng mẫu ngón trên dây Mi',
    minutes: 15,
    goals: [
      'Dùng mẫu "2 sát 3" trên dây Mi: Fa♯ (F♯5), Sol♯ (G♯5), La (A5).',
      'Điều chỉnh khuỷu tay trái khi đổi dây.',
      'Kiểm tra La (ngón 3) bằng cộng hưởng với dây La buông.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Mẫu ngón không đổi, chỉ chuyển sang dây khác. Trên dây Mi: Mi buông, ngón 1 là Fa♯, ngón 2 là Sol♯, ngón 3 là La. Ngón 2 và ngón 3 vẫn sát nhau (Sol♯ – La nửa cung).',
      },
      { type: 'heading', text: 'Khuỷu tay đi cùng dây' },
      {
        type: 'list',
        title: 'Điều chỉnh khuỷu tay trái',
        items: [
          'Khi xuống dây trầm, đưa khuỷu tay nhẹ sang phải (về phía dưới giữa thân đàn).',
          'Khi lên dây cao như dây Mi, đưa khuỷu tay nhẹ sang trái.',
          'Chỉ cần dịch rất nhẹ, bàn tay vẫn thả lỏng, không vặn cổ tay.',
        ],
      },
      {
        type: 'warning',
        title: 'Dây Mi mảnh, dễ đứt',
        text: 'Dây Mi rất mảnh. Không bấm thật mạnh và giữ mặt xa dây khi lên dây hay khi nó đang căng. Nếu dây kêu rít hoặc đau tai, hãy hạ nhẹ lực vĩ.',
      },
      { type: 'heading', text: 'Kiểm tra La bằng cộng hưởng' },
      {
        type: 'p',
        text: 'La (A5) trên dây Mi cao hơn dây La buông đúng một quãng tám. Kéo ngón 3 đúng, dây La buông sẽ rung theo. Đây là cách tự kiểm tra vị trí ngón 3 trên dây Mi.',
      },
      { type: 'p', text: PLAYER_TIP },
      {
        type: 'exercise',
        exerciseId: 'e-string-0123',
        caption: 'Dây Mi: Mi – Fa♯ – Sol♯ – La rồi đi xuống, có một dấu lặng để thả tay.',
      },
      {
        type: 'tip',
        title: 'Thả vai',
        text: 'Dây Mi nằm cao, dễ làm vai nhún lên theo. Thả vai xuống, để đàn tựa lên xương đòn, đừng nhấc cằm.',
      },
    ],
    selfCheck: [
      { id: 'pattern-on-e', text: 'Trên dây Mi, ngón 2 và ngón 3 vẫn sát nhau.' },
      { id: 'elbow-moves', text: 'Tôi đưa khuỷu tay nhẹ sang trái khi lên dây Mi.' },
      { id: 'resonance-a5', text: 'Khi La (ngón 3) đúng, tôi nghe dây La buông rung theo.' },
      { id: 'shoulder-down', text: 'Vai và cổ tôi vẫn thả lỏng khi chơi dây Mi.' },
    ],
    practice: {
      text: 'Kéo chậm Mi – Fa♯ – Sol♯ – La rồi đi xuống, mỗi nốt vài nhịp, nghe dây La buông rung ở nốt cuối. Sau đó chạy bài "Dây Mi" ở 60 BPM.',
      minutes: 8,
    },
    passCriteria: [
      'Tôi chạy bài "Dây Mi: 0 – 1 – 2 – 3 – 2 – 1 – 0" ở 60 BPM, chế độ "Tự nghe", với độ chính xác từ 70% trở lên.',
    ],
  },
  {
    id: '3.4',
    stage: 3,
    title: 'Âm giai La trưởng một quãng tám',
    minutes: 20,
    goals: [
      'Chơi âm giai La trưởng từ A4 lên A5 rồi xuống lại.',
      'Chuyển dây từ La sang Mi êm, không ngắt tiếng.',
      'Dùng drone La để tai bắt được cao độ.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Âm giai là chuỗi nốt đi lên theo một khuôn mẫu. La trưởng một quãng tám: trên dây La là La – Si – Đô♯ – Rê (0 1 2 3), rồi sang dây Mi là Mi – Fa♯ – Sol♯ – La (0 1 2 3). Cả hai dây dùng cùng mẫu "2 sát 3".',
      },
      {
        type: 'list',
        title: 'Các nốt của âm giai',
        items: [
          'Đi lên: La, Si, Đô♯, Rê, Mi, Fa♯, Sol♯, La.',
          'Đi xuống: La, Sol♯, Fa♯, Mi, Rê, Đô♯, Si, La.',
          'Dây La dùng ngón 0 1 2 3; dây Mi dùng ngón 0 1 2 3.',
        ],
      },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'A4' },
        caption: 'Bật drone La và nghe nốt đầu, nốt cuối của âm giai hoà vào nền. Nếu nốt La của bạn đúng, nó hoà ngay.',
      },
      {
        type: 'tool',
        tool: 'metronome',
        preset: { bpm: 60 },
        caption: 'Mỗi nốt trắng dài hai phách ở 60 BPM. Đếm to: một, hai, rồi nốt tiếp theo.',
      },
      { type: 'p', text: PLAYER_TIP },
      {
        type: 'exercise',
        exerciseId: 'scale-a-major-1oct',
        caption: 'Âm giai La trưởng lên và xuống, nốt trắng ở 60 BPM. Nếu bật drone, hãy dùng tai nghe để micro không thu tiếng loa.',
      },
      {
        type: 'tip',
        title: 'Chuyển dây cho êm',
        text: 'Khi từ Rê (ngón 3, dây La) sang Mi (dây Mi buông), giữ nguyên khung bàn tay (đừng thu tay về), nhấc các ngón nhẹ nhàng khi vĩ đã sang dây Mi và không dừng vĩ. Nghe Rê và Mi nối với nhau liền mạch.',
      },
    ],
    selfCheck: [
      { id: 'know-notes', text: 'Tôi đọc được tên các nốt của âm giai La trưởng lên và xuống.' },
      { id: 'two-strings', text: 'Tôi biết dùng ngón 0 1 2 3 trên dây La rồi trên dây Mi.' },
      { id: 'with-drone', text: 'Tôi đã tập với drone La và nghe nốt đầu cuối hoà vào nền.' },
      { id: 'smooth-change', text: 'Khi đổi từ dây La sang dây Mi, vĩ không dừng.' },
      { id: 'relaxed-hand', text: 'Bàn tay trái vẫn nhẹ, ngón cái lỏng.' },
    ],
    practice: {
      text: 'Với drone La, chơi chậm âm giai lên và xuống năm lượt. Sau mỗi lượt nghỉ một nhịp, rũ tay. Cuối buổi chạy bài âm giai ở 60 BPM trong chế độ "Tự nghe".',
      minutes: 10,
    },
    passCriteria: [
      'Tôi chạy bài "Âm giai La trưởng, một quãng tám" ở 60 BPM, chế độ "Tự nghe", với độ chính xác từ 75% trở lên.',
    ],
  },
  {
    id: '3.5',
    stage: 3,
    title: 'Dây Rê và dây Sol; âm giai Rê trưởng',
    minutes: 25,
    goals: [
      'Dùng mẫu "2 sát 3" trên dây Rê (Mi, Fa♯, Sol) và dây Sol (La, Si, Đô).',
      'Kiểm tra Sol (ngón 3) bằng cộng hưởng với dây Sol buông.',
      'Chơi âm giai Rê trưởng một quãng tám từ D4 lên D5.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Mẫu ngón vẫn thế. Trên dây Rê: Rê buông, ngón 1 là Mi, ngón 2 là Fa♯, ngón 3 là Sol, với Fa♯ và Sol sát nhau. Dây Sol là dây trầm nhất: Sol buông, ngón 1 là La, ngón 2 là Si, ngón 3 là Đô, bàn tay vẫn bấm cùng khuôn đó.',
      },
      {
        type: 'warning',
        title: 'Dây trầm dày hơn',
        text: 'Dây Rê và dây Sol dày hơn dây La và dây Mi, nên có thể phải ấn nhỉnh hơn một chút. Vẫn chỉ ấn vừa đủ để dây chạm mặt phím, tuyệt đối không bóp. Nếu tiếng bị rè, hãy kiểm tra ngón có cong và bấm bằng đầu ngón chưa, thay vì ép mạnh hơn.',
      },
      { type: 'heading', text: 'Kiểm tra Sol bằng cộng hưởng' },
      {
        type: 'p',
        text: 'Sol (G4) bấm bằng ngón 3 trên dây Rê cao hơn dây Sol buông đúng một quãng tám. Khi Sol đúng, dây Sol buông rung theo.',
      },
      { type: 'p', text: PLAYER_TIP },
      {
        type: 'exercise',
        exerciseId: 'g-string-0123',
        caption: 'Dây Sol: Sol – La – Si – Đô rồi đi xuống, có dấu lặng để thả tay. Dây này sẽ có mặt trong âm giai Sol trưởng ở Chặng 4.',
      },
      {
        type: 'exercise',
        exerciseId: 'd-string-0123',
        caption: 'Dây Rê: Rê – Mi – Fa♯ – Sol rồi đi xuống, có dấu lặng để thả tay.',
      },
      { type: 'heading', text: 'Âm giai Rê trưởng' },
      {
        type: 'p',
        text: 'Rê trưởng một quãng tám D4 lên D5: dây Rê dùng ngón 0 1 2 3 (Rê, Mi, Fa♯, Sol), rồi dây La dùng ngón 0 1 2 3 (La, Si, Đô♯, Rê). Mẫu ngón giống hệt La trưởng, chỉ khác dây.',
      },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'D4' },
        caption: 'Đổi drone sang Rê để nghe nốt chủ âm của âm giai Rê trưởng.',
      },
      {
        type: 'exercise',
        exerciseId: 'scale-d-major-1oct',
        caption: 'Âm giai Rê trưởng lên và xuống, nốt trắng ở 60 BPM.',
      },
      {
        type: 'tip',
        title: 'Nghỉ giữa lượt',
        text: 'Bài này dài hơn nên đừng cố liền một mạch. Nghỉ một phút sau mỗi mười phút tập, rũ tay, xoay cổ tay và hít thở.',
      },
    ],
    selfCheck: [
      { id: 'd-string-pattern', text: 'Trên dây Rê, Fa♯ và Sol (ngón 2 và 3) sát nhau.' },
      { id: 'resonance-g4', text: 'Khi Sol (ngón 3 dây Rê) đúng, dây Sol buông rung theo.' },
      { id: 'd-scale-notes', text: 'Tôi biết tên các nốt của âm giai Rê trưởng lên và xuống.' },
      { id: 'd-scale-drone', text: 'Tôi đã tập âm giai Rê trưởng cùng drone Rê.' },
      { id: 'no-force', text: 'Tôi không bóp hay ép mạnh dù dây dày hơn.' },
    ],
    practice: {
      text: 'Với drone Rê, chơi chậm âm giai Rê trưởng ba lượt, rồi tập bài dây Rê. Hôm sau xen kẽ La trưởng và Rê trưởng để tay nhớ cùng một mẫu ở hai dây.',
      minutes: 12,
    },
    passCriteria: [
      'Tôi chạy bài "Dây Sol: 0 – 1 – 2 – 3 – 2 – 1 – 0" ở 60 BPM, chế độ "Tự nghe", với độ chính xác từ 70% trở lên.',
      'Tôi chạy bài "Dây Rê: 0 – 1 – 2 – 3 – 2 – 1 – 0" ở 60 BPM, chế độ "Tự nghe", với độ chính xác từ 75% trở lên.',
      'Tôi chạy bài "Âm giai Rê trưởng, một quãng tám" ở 60 BPM, chế độ "Tự nghe", với độ chính xác từ 75% trở lên.',
    ],
  },
  {
    id: '3.6',
    stage: 3,
    title: 'Những giai điệu đầu tiên',
    minutes: 25,
    goals: [
      'Chơi các giai điệu ngắn chỉ dùng ngón 0–3 và mẫu "2 sát 3", ở giọng La trưởng và Rê trưởng.',
      'Nghe báo cáo sau mỗi lượt và tập lại đúng chỗ còn yếu.',
      'Dần giảm lệ thuộc vào màn hình, ưu tiên tai.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Đến lúc chơi nhạc thật. Mọi giai điệu dưới đây là giai điệu dân gian hoặc cổ điển đã thuộc phạm vi công cộng, được soạn lại vào giọng La trưởng hoặc Rê trưởng cho vừa với mẫu ngón của bạn. Tên và nguồn gốc ghi ngay trong từng bài.',
      },
      {
        type: 'list',
        title: 'Các giai điệu',
        items: [
          'Hot Cross Buns (La trưởng) — dân gian Anh, tiếng rao bánh có từ thế kỷ 18. Chỉ ba nốt Đô♯, Si, La, hợp để khởi đầu.',
          'Au clair de la lune, đoạn đầu (La trưởng) — dân gian Pháp, thế kỷ 18.',
          'Ah! vous dirai-je, maman (La trưởng) — dân gian Pháp, thế kỷ 18, ở nước ngoài thường hát với lời "Twinkle, Twinkle, Little Star".',
          'Mary Had a Little Lamb (Rê trưởng) — thập niên 1830.',
          'Frère Jacques (Rê trưởng) — dân gian Pháp, thế kỷ 18. Có nốt móc đơn và một nốt La thấp (A3), bấm bằng ngón 1 trên dây Sol.',
        ],
      },
      {
        type: 'steps',
        title: 'Cách tập mỗi bài',
        items: [
          'Chọn chế độ "Nghe" và nghe máy đàn mẫu một lượt, hát nhẩm theo.',
          'Đặt tốc độ chậm nhất bạn thấy thoải mái và chơi thử vài lượt với chế độ "Nhìn" để biết nốt nào hay lệch.',
          'Chuyển sang "Tự nghe" và chơi trọn bài, rồi xem báo cáo: nốt nào hay cao, nốt nào hay thấp.',
          'Làm theo lời khuyên trong báo cáo, thường là tập riêng ô nhịp khó với drone, rồi chạy lại cả bài.',
          'Chỉ tăng tốc khi độ chính xác ổn định. Chậm và đúng trước, nhanh sau.',
        ],
      },
      { type: 'p', text: PLAYER_TIP },
      {
        type: 'exercise',
        exerciseId: 'song-hot-cross-buns-a',
        caption: 'Hot Cross Buns (La trưởng): ba nốt Đô♯ – Si – La trên dây La.',
      },
      {
        type: 'exercise',
        exerciseId: 'song-au-clair-a',
        caption: 'Au clair de la lune, đoạn đầu (La trưởng).',
      },
      {
        type: 'exercise',
        exerciseId: 'song-twinkle-a',
        caption: 'Ah! vous dirai-je, maman (La trưởng): dùng cả dây La và dây Mi.',
      },
      {
        type: 'exercise',
        exerciseId: 'song-mary-d',
        caption: 'Mary Had a Little Lamb (Rê trưởng).',
      },
      {
        type: 'exercise',
        exerciseId: 'song-frere-jacques-d',
        caption: 'Frère Jacques (Rê trưởng): có nốt móc đơn, nên cần tay nhanh nhạy hơn một chút.',
      },
      {
        type: 'warning',
        title: 'Đừng chơi một mạch quá lâu',
        text: 'Cứ mười phút nghỉ một phút: hạ đàn, thả vai, rũ tay trái và xoay cổ tay. Nếu thấy cổ, vai hoặc ngón tay mỏi hay đau, hãy dừng hẳn buổi tập.',
      },
    ],
    selfCheck: [
      { id: 'listened-first', text: 'Tôi nghe bản mẫu trước khi chơi từng bài.' },
      { id: 'played-self-mode', text: 'Tôi đã chơi ít nhất hai bài ở chế độ "Tự nghe" và xem báo cáo.' },
      { id: 'fixed-weak-bar', text: 'Tôi đã tập riêng một ô nhịp khó theo lời khuyên của báo cáo.' },
      { id: 'steady-time', text: 'Tôi giữ đều theo metronome, không vội ở những chỗ dễ.' },
      { id: 'hand-relaxed', text: 'Vai, cổ và tay trái tôi vẫn thả lỏng khi chơi cả bài.' },
    ],
    practice: {
      text: 'Mỗi ngày chọn một giai điệu: nghe mẫu, tập chậm, chơi "Tự nghe", đọc báo cáo, tập lại chỗ yếu rồi chạy lại cả bài. Xen kẽ các bài cho khỏi chán.',
      minutes: 12,
    },
    passCriteria: [
      'Tôi chạy ít nhất hai trong năm giai điệu ở chế độ "Tự nghe" với độ chính xác từ 70% trở lên (ở tốc độ do tôi chọn, không nhanh hơn 80 BPM).',
      'Tôi đọc được báo cáo và nêu được một nốt mình hay lệch cùng cách sửa.',
    ],
  },
]
