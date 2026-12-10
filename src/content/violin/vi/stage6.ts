import type { Lesson } from '../types'

const PLAYER_TIP =
  'Hãy nghe mẫu ở chế độ "Nghe" trước, tập vài lượt với "Nhìn" để biết nốt nào hay lệch, rồi chuyển sang "Tự nghe" để tai tự lo. Nghỉ giữa các lượt, và dừng hẳn nếu tay hay cổ bị đau.'

export const stage6Lessons: Lesson[] = [
  {
    id: '6.1',
    stage: 6,
    title: 'Thế tay là gì; tìm thế 3',
    minutes: 25,
    goals: [
      'Hiểu "thế tay" là chỗ đặt cả khung bàn tay trên cần đàn, và thế 3 khác thế 1 ở chỗ nào.',
      'Đặt tay ở thế 3 trên dây La: ngón 1 ở Rê (D5), rồi Mi (E5), Fa♯ (F♯5), Sol (G5).',
      'Giữ cho cả bàn tay, ngón cái và cổ tay đi cùng nhau như một khối, không bóp cần.',
      'Kiểm tra cao độ bằng tai với các dây buông (Mi buông, Rê buông).',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Cho tới giờ tay trái của bạn luôn ở thế 1: ngón 1 đặt gần đầu cần, dây La cho ra La – Si – Đô♯ – Rê – Mi. "Thế tay" là chỗ cả khung bàn tay nằm trên cần đàn. Khi cả bàn tay trượt về phía thân đàn, các nốt đổi theo, và bạn chạm tới những nốt cao hơn trên cùng một dây. Thế 3 là thế đầu tiên bạn học sau thế 1.',
      },
      {
        type: 'p',
        text: 'Ở thế 3, ngón 1 nằm đúng chỗ ngón 3 từng nằm ở thế 1. Trên dây La, ngón 3 ở thế 1 là Rê (D5), nên ngón 1 ở thế 3 cũng là Rê. Khung tay mới có mẫu "3 sát 4": ngón 1 – 2 cách một cung, ngón 2 – 3 cách một cung, còn ngón 3 và 4 sát nhau (nửa cung). Hãy nhớ nó như một mẫu mới, đừng áp mẫu "2 sát 3" quen thuộc.',
      },
      {
        type: 'list',
        title: 'Các nốt ở thế 3 (ngón 1 – 2 – 3 – 4)',
        items: [
          'Dây La: Rê – Mi – Fa♯ – Sol (D5 – E5 – F♯5 – G5).',
          'Dây Rê: Sol – La – Si – Đô (G4 – A4 – B4 – C5).',
          'Dây Sol: Đô – Rê – Mi – Fa (C4 – D4 – E4 – F4). Chưa có bài tập cho dây này, bạn có thể nghe thử trên bản đồ cần đàn.',
        ],
      },
      { type: 'heading', text: 'Cả bàn tay đi cùng nhau' },
      {
        type: 'steps',
        items: [
          'Chơi Rê (D5) bằng ngón 3 ở thế 1 và nghe kỹ cao độ của nó. Đó là nốt bạn sẽ tìm lại.',
          'Thả lỏng tay, để cánh tay đưa cả bàn tay về phía thân đàn. Ngón cái đi theo bàn tay, không ở lại phía sau; cổ tay vẫn thẳng, không gập.',
          'Đặt ngón 1 vào chỗ Rê bạn vừa nghe, rồi kiểm tra bằng tai: nếu Rê đúng, dây Rê buông sẽ rung theo và tiếng đàn vang hẳn lên (như ở Bài 3.2).',
          'Giữ ngón 1, đặt ngón 2 cách ngón 1 một cung: đó là Mi (E5). Nốt này phải cùng cao độ với dây Mi buông. Chơi lần lượt Mi bằng ngón 2 và Mi buông, rồi so hai âm.',
          'Thêm ngón 3 (Fa♯) và ngón 4 (Sol); ngón 3 và 4 sát nhau.',
        ],
      },
      {
        type: 'tip',
        title: 'Mốc cho bàn tay',
        text: 'Ở thế 3, lòng bàn tay có thể chạm nhẹ vào vai đàn (chỗ cần đàn nối với thân). Hãy coi đó là một mốc báo "tôi đã tới thế 3", không phải chỗ để tựa hay đỡ đàn. Nếu bạn thấy mình đang nén bàn tay vào đó, hãy thả ra.',
      },
      {
        type: 'warning',
        title: 'Đừng bóp cần để giữ chỗ',
        text: 'Khi bàn tay lên cao, nhiều người bóp ngón cái vào cần cho chắc. Hãy giữ ngón cái lỏng như ở Bài 1.4: ngón cái chỉ đi theo, không kẹp. Vai không nhún, cổ không kẹp đàn. Nếu tay mỏi hay đau, dừng và nghỉ.',
      },
      {
        type: 'tool',
        tool: 'fingerboard',
        preset: { position: 3 },
        caption: 'Bản đồ cần đàn ở thế 3: bấm vào từng vị trí để nghe và đối chiếu với tai của bạn.',
      },
      {
        type: 'exercise',
        exerciseId: 'pos3-a-string',
        caption: 'Dây La ở thế 3: Rê – Mi – Fa♯ – Sol lên rồi xuống, nốt trắng, 50 BPM. Mi (ngón 2) trùng dây Mi buông; Rê (ngón 1) vang cùng dây Rê buông.',
      },
      {
        type: 'exercise',
        exerciseId: 'pos3-d-string',
        caption: 'Dây Rê ở thế 3: Sol – La – Si – Đô lên rồi xuống, nốt trắng, 50 BPM. La (ngón 2) trùng dây La buông; Sol (ngón 1) vang cùng dây Sol buông.',
      },
      { type: 'tip', title: 'Về trình chơi', text: PLAYER_TIP },
    ],
    selfCheck: [
      { id: 'position-defined', text: 'Tôi giải thích được "thế tay" là gì và thế 3 khác thế 1 ở chỗ nào.' },
      { id: 'finger1-on-d', text: 'Tôi đặt được ngón 1 ở thế 3 trên dây La vào đúng Rê (D5), kiểm tra bằng dây Rê buông rung theo.' },
      { id: 'e-matches-open', text: 'Mi (ngón 2) ở thế 3 trùng với dây Mi buông khi tôi chơi hai âm lần lượt.' },
      { id: 'pattern-34', text: 'Tôi biết ở thế 3 ngón 3 và 4 sát nhau, còn ngón 1 – 2 và 2 – 3 cách một cung.' },
      { id: 'hand-as-block', text: 'Cả bàn tay, ngón cái và cổ tay cùng đi; ngón cái không bị bỏ lại phía sau.' },
      { id: 'no-squeeze', text: 'Ngón cái lỏng, vai và cổ thả lỏng, tay không đau.' },
    ],
    practice: {
      text: 'Mỗi lượt: chơi Rê bằng ngón 3 ở thế 1, đưa cả tay sang thế 3 và tìm lại đúng nốt đó bằng ngón 1; kiểm tra bằng dây Rê buông, rồi tìm Mi và so với dây Mi buông. Sau đó chạy hai bài tập thế 3 ở 50 BPM. Nghỉ giữa các lượt.',
      minutes: 12,
    },
    passCriteria: [
      'Tôi chạy bài "Dây La ở thế 3: Rê – Mi – Fa♯ – Sol" ở 50 BPM, chế độ "Tự nghe", với độ chính xác từ 70% trở lên.',
      'Tôi chạy bài "Dây Rê ở thế 3: Sol – La – Si – Đô" ở 50 BPM, chế độ "Tự nghe", với độ chính xác từ 70% trở lên.',
      'Tay trái tôi thả lỏng suốt bài, không đau, không bóp cần.',
    ],
  },
  {
    id: '6.2',
    stage: 6,
    title: 'Đổi thế trên một ngón',
    minutes: 25,
    goals: [
      'Đổi thế bằng cả cánh tay, không bằng cách vươn ngón.',
      'Đổi thế trên ngón 1 (Si ↔ Rê) và trên ngón 2 (Đô♯ ↔ Mi) ở dây La.',
      'Nghe được tiếng trượt khi tập chậm, rồi làm cho tiếng trượt nhẹ và nhanh dần.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Ở Bài 6.1 bạn đặt tay thẳng vào thế 3. Bây giờ bạn học cách đi từ thế 1 sang thế 3 và quay về trong một động tác liền mạch. Cách dễ nhất là đổi thế trên một ngón: cùng một ngón bấm nốt cũ rồi trượt sang nốt mới, nên tai và tay đều biết mình sắp đến đâu.',
      },
      {
        type: 'steps',
        title: 'Một lần đổi thế',
        items: [
          'Nhả lực bấm. Ngón vẫn chạm dây nhưng nhẹ như đang đặt, không ấn.',
          'Cánh tay đưa cả bàn tay đi: ngón cái và cổ tay đi cùng. Ngón không tự vươn, bàn tay không bị bỏ lại.',
          'Ngón trượt dọc dây tới nốt mới. Ở giai đoạn đầu bạn sẽ nghe một tiếng trượt nhỏ; đó là bình thường và còn có ích, vì tai nghe được đường đi.',
          'Tới nơi, bấm lại vừa đủ lực. Đừng đợi tới khi tới nơi mới "tìm" nốt: tai đã biết nốt đó trước khi tay tới.',
        ],
      },
      {
        type: 'list',
        title: 'Hai bài tập đổi thế (dây La)',
        items: [
          'Trên ngón 1: Si (B4, thế 1) ↔ Rê (D5, thế 3). Rê vang cùng dây Rê buông.',
          'Trên ngón 2: Đô♯ (C♯5, thế 1) ↔ Mi (E5, thế 3). Mi phải trùng dây Mi buông: chơi Mi bằng ngón 2 rồi dây Mi buông, lần lượt, để so hai âm.',
        ],
      },
      {
        type: 'warning',
        title: 'Chậm mà đúng trước, nhanh sau',
        text: 'Đổi thế chậm mà đúng cao độ, rồi mới tăng dần. Đừng "phóng" cả tay lên rồi dò nốt. Nếu nốt đến bị lệch, chậm lại và nghe lại tiếng trượt. Không nhún vai, không bóp cần khi trượt. Nếu cánh tay hay cổ mỏi, dừng và nghỉ.',
      },
      {
        type: 'tool',
        tool: 'fingerboard',
        preset: { position: 3 },
        caption: 'Nhìn lại ngón 1 và ngón 2 ở thế 3 trên dây La: Rê và Mi. Chuyển sang Thế 1 để so với Si và Đô♯.',
      },
      {
        type: 'exercise',
        exerciseId: 'shift-1-a',
        caption: 'Đổi thế trên ngón 1 (dây La): Si ↔ Rê, nốt tròn rồi nốt trắng, 50 BPM. Bản nhạc ghi "III" ở nốt đầu tiên ở thế 3, "I" khi quay về, và một đường nối ở chỗ đổi thế.',
      },
      {
        type: 'exercise',
        exerciseId: 'shift-2-a',
        caption: 'Đổi thế trên ngón 2 (dây La): Đô♯ ↔ Mi, nốt tròn rồi nốt trắng, 50 BPM. Mi phải trùng với dây Mi buông.',
      },
      { type: 'tip', title: 'Về trình chơi', text: PLAYER_TIP },
    ],
    selfCheck: [
      { id: 'release-pressure', text: 'Tôi nhả lực bấm trước khi trượt, ngón vẫn chạm dây.' },
      { id: 'arm-leads', text: 'Cánh tay đưa bàn tay đi; ngón cái và cổ tay đi cùng, không bị bỏ lại.' },
      { id: 'hear-slide', text: 'Khi tập chậm tôi nghe được tiếng trượt, và nó nhẹ dần khi tôi quen.' },
      { id: 'd-resonates', text: 'Rê (ngón 1, thế 3) vang cùng dây Rê buông.' },
      { id: 'e-matches-open', text: 'Mi (ngón 2, thế 3) trùng dây Mi buông.' },
      { id: 'no-tension', text: 'Không nhún vai, không bóp cần khi trượt.' },
    ],
    practice: {
      text: 'Tập chậm từng lần đổi thế trên ngón 1 với dây Rê buông bên cạnh để so cao độ; sau đó làm tương tự với ngón 2 và dây Mi buông. Chỉ tăng tốc khi nốt đến đúng liên tục. Rồi chạy hai bài tập ở 50 BPM, chế độ Tự nghe.',
      minutes: 12,
    },
    passCriteria: [
      'Tôi chạy bài "Đổi thế trên ngón 1 (dây La): Si ↔ Rê" ở 50 BPM, chế độ "Tự nghe", với độ chính xác từ 65% trở lên.',
      'Tôi chạy bài "Đổi thế trên ngón 2 (dây La): Đô♯ ↔ Mi" ở 50 BPM, chế độ "Tự nghe", với độ chính xác từ 65% trở lên.',
      'Tôi tự nghe được Rê và Mi ở thế 3 khớp với dây Rê buông và dây Mi buông.',
    ],
  },
  {
    id: '6.3',
    stage: 6,
    title: 'Âm giai Sol trưởng ở thế 3',
    minutes: 20,
    goals: [
      'Chơi âm giai Sol trưởng một quãng tám chỉ trong thế 3, trên hai dây (Rê và La).',
      'Giữ nguyên khung tay "3 sát 4" khi đổi dây, không đổi thế.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Ở Bài 4.2 bạn chơi Sol trưởng với nhiều dây buông. Lần này cả âm giai nằm trong một khung tay duy nhất ở thế 3, không có dây buông: Sol – La – Si – Đô trên dây Rê (ngón 1 – 2 – 3 – 4), rồi Rê – Mi – Fa♯ – Sol trên dây La (ngón 1 – 2 – 3 – 4). Cùng một mẫu "3 sát 4" lặp lại trên hai dây.',
      },
      {
        type: 'list',
        title: 'Âm giai Sol trưởng ở thế 3',
        items: [
          'Dây Rê: G4 (1) – A4 (2) – B4 (3) – C5 (4). Si – Đô là nửa cung, ngón 3 và 4 sát nhau.',
          'Dây La: D5 (1) – E5 (2) – F♯5 (3) – G5 (4). Fa♯ – Sol là nửa cung, ngón 3 và 4 sát nhau.',
          'Đi xuống bằng đúng các ngón đó theo thứ tự ngược lại.',
        ],
      },
      {
        type: 'steps',
        title: 'Đổi dây mà không đổi thế',
        items: [
          'Giữ bàn tay, ngón cái và cổ tay ở nguyên chỗ; chỉ khuỷu tay phải đổi mức dây.',
          'Từ Đô (ngón 4, dây Rê) sang Rê (ngón 1, dây La): chuẩn bị ngón 1 phía trên dây La trước khi vĩ sang dây.',
          'Ngón 1 vang cùng dây buông cùng tên: G4 với dây Sol, D5 với dây Rê. Dùng chúng làm điểm tựa của tai.',
          'Nghe xem hai chỗ nửa cung (Si – Đô và Fa♯ – Sol) có sát nhau như nhau trên hai dây không.',
        ],
      },
      {
        type: 'tip',
        title: 'Cùng âm giai, hai cảm giác',
        text: 'Khi đã quen, thử chơi lại âm giai Sol trưởng ở Bài 4.2 rồi chơi bản này. Cùng giọng, cùng tên nốt, nhưng bàn tay ở chỗ khác hẳn và màu âm trên mỗi dây cũng khác.',
      },
      {
        type: 'exercise',
        exerciseId: 'scale-g-major-pos3',
        caption: 'Âm giai Sol trưởng một quãng tám hoàn toàn ở thế 3: lên rồi xuống, 60 BPM.',
      },
      { type: 'tip', title: 'Về trình chơi', text: PLAYER_TIP },
    ],
    selfCheck: [
      { id: 'one-frame', text: 'Tôi chơi cả âm giai trong một khung tay "3 sát 4", không đổi thế giữa chừng.' },
      { id: 'cross-strings', text: 'Tôi đổi từ dây Rê sang dây La mà tay trái không rời thế.' },
      { id: 'half-steps', text: 'Tôi nghe được hai chỗ nửa cung: Si – Đô và Fa♯ – Sol.' },
      { id: 'resonance', text: 'Rê (ngón 1, dây La) vang cùng dây Rê buông, Sol (ngón 1, dây Rê) vang cùng dây Sol buông.' },
      { id: 'relaxed', text: 'Tay trái thả lỏng, không đau.' },
    ],
    practice: {
      text: 'Chơi từng dây riêng: Sol – La – Si – Đô rồi Rê – Mi – Fa♯ – Sol, kiểm tra bằng các dây buông. Sau đó nối hai dây thành âm giai, ở 50 – 60 BPM, chế độ Tự nghe.',
      minutes: 10,
    },
    passCriteria: [
      'Tôi chạy bài "Âm giai Sol trưởng ở thế 3, một quãng tám" ở 60 BPM, chế độ "Tự nghe", với độ chính xác từ 70% trở lên.',
      'Tay trái tôi thả lỏng suốt bài, không đau, không bóp cần.',
    ],
  },
  {
    id: '6.4',
    stage: 6,
    title: 'Giai điệu ở thế 3',
    minutes: 20,
    goals: [
      'Chơi chủ đề «Ode an die Freude» trọn bài ở thế 3.',
      'So sánh cảm giác với bản thế 1 đã học ở Bài 4.5.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Bạn đã biết giai điệu này ở Bài 4.5, chơi ở thế 1. Bây giờ chính các nốt đó (cùng cao độ, cùng độ dài) được chơi ở thế 3: phần lớn nằm trên dây Rê, và nốt Rê cao nằm trên dây La. Chỉ có nốt Rê thấp (D4) là dây Rê buông, trong lúc bàn tay vẫn ở thế 3.',
      },
      {
        type: 'list',
        title: 'Các nốt và ngón ở thế 3',
        items: [
          'Sol (G4): dây Rê, ngón 1. La (A4): dây Rê, ngón 2.',
          'Si (B4): dây Rê, ngón 3. Đô (C5): dây Rê, ngón 4.',
          'Rê (D5): dây La, ngón 1.',
          'Rê thấp (D4): dây Rê buông. Bàn tay vẫn ở thế 3, đợi sẵn để quay lại Si.',
        ],
      },
      {
        type: 'steps',
        title: 'Cách tập',
        items: [
          'Tập từng câu, chậm. Hát hoặc nghĩ trong đầu giai điệu trước khi chơi: tai dẫn tay.',
          'Si – Đô dùng ngón 3 và 4 sát nhau; đừng chuyển sang ngón khác cho "dễ".',
          'Giữ bàn tay yên ở thế 3. Nếu thấy tay rời chỗ, dừng và đặt lại ngón 1 trên Sol.',
          'Khi đã chắc, chơi trọn bài ở 60 BPM.',
        ],
      },
      {
        type: 'tip',
        title: 'Cùng nốt, tiếng khác',
        text: 'Một nốt như Si (B4) ở thế 1 nằm trên dây La, còn ở thế 3 nằm trên dây Rê. Dây Rê cho tiếng dày và ấm hơn. Nghe sự khác biệt đó là một phần của việc làm chủ thế tay.',
      },
      {
        type: 'exercise',
        exerciseId: 'song-ode-g-pos3',
        caption: 'Ode an die Freude (Beethoven, 1824), chủ đề ở Sol trưởng, soạn ngón ở thế 3. Tốc độ 60 BPM, hạ xuống 40 BPM nếu cần.',
      },
      { type: 'tip', title: 'Về trình chơi', text: PLAYER_TIP },
    ],
    selfCheck: [
      { id: 'whole-tune', text: 'Tôi chơi trọn giai điệu ở thế 3 mà không tuột về thế 1.' },
      { id: 'fingering', text: 'Tôi dùng đúng ngón: Sol – La – Si – Đô là ngón 1 – 2 – 3 – 4 trên dây Rê, Rê cao là ngón 1 dây La.' },
      { id: 'open-d', text: 'Ở nốt Rê thấp (dây Rê buông) bàn tay vẫn ở thế 3, sẵn sàng cho nốt kế tiếp.' },
      { id: 'compare', text: 'Tôi nêu được một khác biệt giữa bản thế 3 và bản thế 1 ở Bài 4.5 (cảm giác bàn tay hoặc màu âm).' },
      { id: 'relaxed', text: 'Tay và vai thả lỏng cả bài, không đau.' },
    ],
    practice: {
      text: 'Tập từng hai ô nhịp, chậm, rồi nối lại. So với bản thế 1 ở Bài 4.5: chơi một đoạn ở mỗi thế và để ý bàn tay và màu âm khác nhau thế nào. Sau cùng chạy cả bài ở 60 BPM, chế độ Tự nghe.',
      minutes: 10,
    },
    passCriteria: [
      'Tôi chạy bài "Ode an die Freude — chủ đề (Sol trưởng, thế 3)" ở 60 BPM, chế độ Tự nghe, và đạt độ chính xác từ 70%.',
      'Tôi chơi được trọn bài mà không căng tay hay vai.',
    ],
  },
]
