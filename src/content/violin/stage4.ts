import type { Lesson } from './types'

export const stage4Lessons: Lesson[] = [
  {
    id: '4.1',
    stage: 4,
    title: 'Ngón 2 thấp',
    minutes: 20,
    goals: [
      'Phân biệt bằng tai Đô♯ (C♯5) và Đô tự nhiên (C5) trên dây La.',
      'Đặt ngón 2 sát ngón 1 khi cần "2 thấp", mà ngón 1 và ngón 3 không đổi chỗ.',
      'Chạy bài tập đối chiếu Si – Đô♯ – Si – Đô với độ chính xác từ 70%.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Ở Chặng 3 bạn dùng mẫu "2 sát 3": ngón 2 nằm sát ngón 3. Hôm nay bạn học mẫu thứ hai, "2 thấp": ngón 2 dịch về phía ngón 1 và nằm sát nó. Cả hai mẫu đều đúng, mỗi mẫu dành cho những nốt khác nhau. Hãy làm chậm và dùng tai nhiều hơn mắt.',
      },
      { type: 'heading', text: 'Hai mẫu, một khác biệt nhỏ' },
      {
        type: 'diagram',
        id: 'pattern-low2',
        caption:
          'Mẫu "2 thấp": ngón 1 và ngón 2 sát nhau (nửa cung), ngón 2 và ngón 3 cách nhau một cung. Trên dây La, ngón 2 là Đô tự nhiên (C5) thay vì Đô♯ (C♯5).',
      },
      {
        type: 'list',
        title: 'So sánh trên dây La',
        items: [
          '"2 sát 3": La – Si – Đô♯ – Rê. Ngón 1 → 2 một cung, ngón 2 → 3 nửa cung.',
          '"2 thấp": La – Si – Đô – Rê. Ngón 1 → 2 nửa cung, ngón 2 → 3 một cung.',
          'Ngón 1 (Si) và ngón 3 (Rê) đứng yên ở cả hai mẫu. Chỉ có ngón 2 dịch chỗ.',
        ],
      },
      {
        type: 'tool',
        tool: 'fingerboard',
        caption: 'Bấm chọn mẫu "2 cao" rồi "2 thấp" và nghe ngón 2 trên dây La: Đô♯ rồi Đô.',
      },
      { type: 'heading', text: 'Tìm Đô bằng tai' },
      {
        type: 'steps',
        items: [
          'Đặt đàn lên vai, thả lỏng vai và cổ như Bài 1.2.',
          'Đặt ngón 1 (Si) trên dây La và để ngón đó nằm yên.',
          'Đặt ngón 3 (Rê) lên, giữ cả hai ngón trên dây.',
          'Đặt ngón 2 vào chỗ quen thuộc, sát ngón 3, để nghe Đô♯. Nhấc ngón 2 lên.',
          'Đặt lại ngón 2, lần này dịch nó về phía ngón 1 cho đến khi nó chạm sát ngón 1. Nghe Đô tự nhiên: âm này thấp hơn Đô♯ nửa cung.',
          'Lặp lại hai vị trí vài lần và nghe sự khác biệt. Kiểm tra bằng tuner sau khi đã đoán bằng tai.',
        ],
      },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'A4' },
        caption:
          'Drone La giúp tai bạn có điểm tựa. Hãy lắng nghe Đô♯ và Đô so với nốt nền La: hai nốt này nghe khác nhau về "màu" chứ không chỉ cao thấp.',
      },
      {
        type: 'tip',
        title: 'Chỉ ngón 2 di chuyển',
        text: 'Nếu cả bàn tay xê dịch khi bạn chuyển từ Đô♯ sang Đô, Si và Rê cũng sẽ lệch theo. Hãy giữ ngón 1 và ngón 3 nằm im, chỉ để ngón 2 trượt nhẹ.',
      },
      { type: 'heading', text: 'Bài tập đối chiếu' },
      {
        type: 'exercise',
        exerciseId: 'a-low2-contrast',
        caption: 'Si – Đô♯ – Si – Đô. Chạy ở chế độ Tự nghe, mặc định 60 BPM. Để ý ô nhịp có cả Đô♯ lẫn Đô.',
      },
      {
        type: 'warning',
        title: 'Giữ tay thả lỏng',
        text: 'Cố tìm đúng vị trí dễ làm bạn bóp cần đàn. Ngón cái trái vẫn lỏng, vai thả xuống. Nếu thấy mỏi hay đau, dừng lại, rũ tay một phút rồi mới tập tiếp.',
      },
    ],
    selfCheck: [
      { id: 'hear-difference', text: 'Tôi nghe được sự khác biệt giữa Đô♯ và Đô trên dây La.' },
      { id: 'second-only', text: 'Khi chuyển Đô♯ ↔ Đô, ngón 1 và ngón 3 của tôi đứng yên, chỉ ngón 2 dịch.' },
      { id: 'close-to-first', text: 'Với Đô tự nhiên, ngón 2 chạm sát ngón 1.' },
      { id: 'thumb-loose', text: 'Ngón cái trái vẫn lỏng, tôi không bóp cần đàn.' },
      { id: 'ear-before-tuner', text: 'Tôi đoán bằng tai trước, rồi mới kiểm tra bằng tuner.' },
    ],
    practice: {
      text: 'Mỗi ngày chạy bài Si – Đô♯ – Si – Đô vài lượt ở chế độ Tự nghe, mỗi lượt nghỉ một nhịp để rũ tay. Trước khi xem báo cáo, thử đoán nốt nào chưa chuẩn.',
      minutes: 10,
    },
    passCriteria: [
      'Tôi chạy bài "Si – Đô♯ – Si – Đô" ở 60 BPM, chế độ Tự nghe, và đạt độ chính xác từ 70%.',
      'Tôi tự nghe ra được khi nào ngón 2 đang là Đô♯ và khi nào là Đô.',
    ],
  },
  {
    id: '4.2',
    stage: 4,
    title: 'Âm giai Sol trưởng, hai quãng tám',
    minutes: 25,
    goals: [
      'Chơi âm giai Sol trưởng từ G3 đến G5 trên cả bốn dây, lên và xuống.',
      'Biết dây nào dùng mẫu "2 sát 3", dây nào dùng mẫu "2 thấp".',
      'Chạy bài âm giai ở 60 BPM với độ chính xác từ 70%.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Âm giai Sol trưởng đi qua cả bốn dây, từ dây Sol buông đến Sol cao nhất trên dây Mi. Khoá nhạc của Sol trưởng chỉ có một dấu thăng là Fa♯, nên Đô là Đô tự nhiên. Bạn sẽ thấy lúc nào dùng "2 sát 3", lúc nào dùng "2 thấp".',
      },
      { type: 'heading', text: 'Bản đồ ngón tay' },
      {
        type: 'list',
        title: 'Mỗi dây một mẫu',
        items: [
          'Dây Sol: "2 sát 3", ngón 0 1 2 3 = Sol – La – Si – Đô.',
          'Dây Rê: "2 sát 3", ngón 0 1 2 3 = Rê – Mi – Fa♯ – Sol.',
          'Dây La: "2 thấp", ngón 0 1 2 3 = La – Si – Đô – Rê.',
          'Dây Mi: "2 thấp", ngón 0 1 2 = Mi – Fa♯ – Sol.',
        ],
      },
      {
        type: 'diagram',
        id: 'pattern-high2',
        caption:
          'Nhắc lại mẫu "2 sát 3" của Chặng 3 (dùng trên dây Sol và dây Rê). Hai dây còn lại dùng mẫu "2 thấp" như Bài 4.1.',
      },
      {
        type: 'p',
        text: 'Khi sang dây mới, ngón của bạn phải chuyển mẫu đúng lúc. Dây Sol và dây Rê giữ ngón 2 sát ngón 3. Từ dây La, ngón 2 dịch về sát ngón 1. Hãy chậm lại ở chỗ chuyển dây La để chuẩn bị tay.',
      },
      { type: 'heading', text: 'Tập từng đoạn' },
      {
        type: 'steps',
        items: [
          'Đặt drone ở nốt Sol (G3). Giữ cho tai bạn có chủ âm.',
          'Chơi dây Sol và dây Rê (Sol đến Sol, một quãng tám), nốt đen ở 60 BPM.',
          'Chơi dây La và dây Mi (La đến Sol cao), dùng "2 thấp". Nghe kỹ Đô tự nhiên.',
          'Nối hai nửa lại, lên rồi xuống.',
          'Khuỷu tay trái đưa nhẹ sang phải khi xuống dây trầm, sang trái khi lên dây cao.',
        ],
      },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'G3' },
        caption: 'Drone Sol (G3) làm điểm tựa. Nghe từng nốt của giai so với nốt nền.',
      },
      {
        type: 'exercise',
        exerciseId: 'scale-g-major-2oct',
        caption: 'Âm giai Sol trưởng G3 → G5, lên rồi xuống. Bắt đầu ở 60 BPM, chế độ Tự nghe.',
      },
      {
        type: 'tip',
        title: 'Chậm ở chỗ chuyển mẫu',
        text: 'Nếu độ chính xác thấp ở nốt Đô (dây La), tập riêng dây La và dây Mi với drone trước, rồi mới nối với hai dây trầm.',
      },
      {
        type: 'warning',
        title: 'Nghỉ giữa các lượt',
        text: 'Hai quãng tám là một bài tập dài. Nghỉ ngắn giữa các lượt, rũ tay và xoay vai. Nếu tay trái hay cổ bị đau hoặc căng, dừng lại.',
      },
    ],
    selfCheck: [
      { id: 'layout-known', text: 'Tôi nói được dây nào dùng "2 sát 3" và dây nào dùng "2 thấp".' },
      { id: 'c-natural', text: 'Tôi nghe và đặt được Đô tự nhiên trên dây La trong âm giai.' },
      { id: 'f-sharp', text: 'Tôi nhớ Fa♯ là dấu thăng duy nhất trong Sol trưởng.' },
      { id: 'elbow-moves', text: 'Khuỷu tay trái đưa nhẹ theo từng dây, tôi không vặn cổ tay.' },
      { id: 'thumb-loose', text: 'Ngón cái trái vẫn lỏng, vai và cổ thả lỏng.' },
    ],
    practice: {
      text: 'Tập chậm từng nửa âm giai với drone Sol, rồi nối lại. Mỗi lượt chạy bài âm giai ở chế độ Tự nghe, nghỉ giữa các lượt.',
      minutes: 12,
    },
    passCriteria: [
      'Tôi chạy bài "Âm giai Sol trưởng, hai quãng tám" ở 60 BPM, chế độ Tự nghe, và đạt độ chính xác từ 70%.',
      'Tôi nói được vì sao Đô trong Sol trưởng là Đô tự nhiên.',
    ],
  },
  {
    id: '4.3',
    stage: 4,
    title: 'Luyến (slur)',
    minutes: 20,
    goals: [
      'Chơi hai nốt rồi bốn nốt trong một đường vĩ.',
      'Chia đều chiều dài vĩ cho các nốt trong dấu luyến.',
      'Đổi nốt bằng ngón tay đúng lúc mà vĩ không dừng.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Luyến (slur) là chơi nhiều nốt trong một đường vĩ, không đổi chiều vĩ. Ký hiệu trên bản nhạc là một đường cong nối các nốt. Khi luyến, bàn tay trái làm việc đổi nốt, còn tay phải giữ cho vĩ đi đều.',
      },
      { type: 'heading', text: 'Ba điều cần nhớ' },
      {
        type: 'list',
        items: [
          'Chia đều chiều dài vĩ: mỗi nốt trong dấu luyến dùng cùng một phần vĩ.',
          'Ngón tay đổi nốt đúng lúc, ngay khi nốt mới bắt đầu, không sớm không muộn.',
          'Vĩ không dừng và không giật khi ngón đổi nốt. Tiếng đàn liền mạch.',
        ],
      },
      { type: 'heading', text: 'Từ hai nốt đến bốn nốt' },
      {
        type: 'steps',
        items: [
          'Chơi La – Si bằng hai nốt riêng, mỗi nốt một đường vĩ.',
          'Chơi lại, lần này gộp hai nốt vào một đường vĩ xuống. Chia đều vĩ: nửa đầu cho La, nửa sau cho Si.',
          'Thử đổi sang đường vĩ lên với cặp Đô♯ – Rê, rồi cặp ngược lại.',
          'Chậm lại và nghe: giữa hai nốt có ngắt tiếng hay giật vĩ không?',
          'Khi hai nốt đã đều, gộp bốn nốt La – Si – Đô♯ – Rê vào một đường vĩ, mỗi nốt chiếm một phần tư vĩ.',
        ],
      },
      {
        type: 'exercise',
        exerciseId: 'slur-a-major',
        caption:
          'Luyến hai nốt rồi bốn nốt trong La trưởng. Có ký hiệu vĩ ⊓ (xuống) và V (lên) ở đầu mỗi dấu luyến. Chạy ở 60 BPM.',
      },
      {
        type: 'tool',
        tool: 'metronome',
        preset: { bpm: 60 },
        caption: 'Nếu cần, tập một mình với metronome 60 BPM, đếm to rồi mới chạy bài.',
      },
      {
        type: 'tip',
        title: 'Tự nghe bằng tai',
        text: 'Hai điều cần nghe: (1) mỗi nốt trong dấu luyến to bằng nhau, (2) giữa các nốt không có tiếng ngắt hay giật vĩ. Nếu nốt cuối nhỏ dần hoặc nốt đầu quá to, bạn đang chia vĩ chưa đều.',
      },
      {
        type: 'warning',
        title: 'Thả lỏng tay phải',
        text: 'Khi cố giữ vĩ đi đều, nhiều người nắm chặt vĩ. Giữ ngón cái và ngón út cong mềm. Nếu cổ tay hay vai mỏi, dừng và rũ tay.',
      },
    ],
    selfCheck: [
      { id: 'two-notes-one-bow', text: 'Tôi chơi được hai nốt trong một đường vĩ, nghe liền mạch.' },
      { id: 'four-notes-one-bow', text: 'Tôi chơi được bốn nốt trong một đường vĩ.' },
      { id: 'even-bow', text: 'Các nốt trong dấu luyến to bằng nhau, vĩ chia đều.' },
      { id: 'fingers-on-time', text: 'Ngón tay đổi nốt đúng lúc, vĩ không dừng hay giật.' },
      { id: 'bow-hand-relaxed', text: 'Tay phải vẫn thả lỏng, ngón cái và ngón út cong.' },
    ],
    practice: {
      text: 'Tập luyến hai nốt rồi bốn nốt trên dây La. Mỗi lần xong một lượt, tự nghe lại xem vĩ có đều và liền mạch không.',
      minutes: 10,
    },
    passCriteria: [
      'Tôi tự nghe thấy tiếng đàn liền mạch giữa các nốt luyến: không ngắt, không giật vĩ.',
      'Tôi tự nghe thấy các nốt trong dấu luyến to đều nhau.',
      'Tôi chạy bài "Luyến hai nốt rồi bốn nốt (La trưởng)" ở 60 BPM, chế độ Tự nghe, và đạt độ chính xác từ 70%.',
    ],
  },
  {
    id: '4.4',
    stage: 4,
    title: 'Ngón 4',
    minutes: 20,
    goals: [
      'Đặt ngón út (ngón 4) cong, không duỗi khoá.',
      'Nghe ngón 4 trùng với dây buông bên cạnh: Mi5 trên dây La, La4 trên dây Rê, Rê4 trên dây Sol.',
      'Biết dừng và nghỉ khi mỏi.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Ngón út cho bạn thêm một nốt trên mỗi dây. Điều đặc biệt: ngón 4 chơi đúng cao độ của dây buông kế bên. Vì vậy bạn có thể kiểm tra bằng cách so trực tiếp.',
      },
      {
        type: 'warning',
        title: 'Bài này dễ gây căng nhất',
        text: 'Ngón út ngắn và yếu nên người mới hay căng tay để với tới. Làm ít, chậm và nghỉ nhiều. Nếu thấy mỏi, đau hoặc tê, dừng ngay, rũ tay, và tiếp tục vào hôm sau.',
      },
      {
        type: 'diagram',
        id: 'left-hand-frame',
        caption:
          'Khung bàn tay trái: cổ tay thẳng, ngón cái đối diện khoảng ngón trỏ, các ngón cong trên dây. Giữ khung này khi đặt ngón út.',
      },
      { type: 'heading', text: 'Ngón 4 bằng dây buông bên cạnh' },
      {
        type: 'list',
        items: [
          'Trên dây La, ngón 4 là Mi5 (E5), cùng cao độ với dây Mi buông.',
          'Trên dây Rê, ngón 4 là La4 (A4), cùng cao độ với dây La buông.',
          'Trên dây Sol, ngón 4 là Rê4 (D4), cùng cao độ với dây Rê buông.',
        ],
      },
      {
        type: 'steps',
        title: 'Đặt ngón út',
        items: [
          'Giữ khung bàn tay như sơ đồ và đặt ngón 1, 2, 3 lên dây trước.',
          'Đặt ngón út cong, bấm bằng đầu ngón. Không duỗi thẳng ngón út và không khoá khớp.',
          'Nếu bàn tay nhỏ, để cả bàn tay xoay nhẹ về phía ngón út thay vì căng duỗi ngón.',
          'Kéo nốt vừa bấm, rồi kéo dây buông bên cạnh, lần lượt từng nốt. Khi nốt bấm đúng cao độ, dây buông bên cạnh rung theo (cộng hưởng) và tiếng đàn vang hẳn lên; nếu không có sự cộng hưởng ấy, chỉnh nhẹ vị trí ngón út.',
          'Thả ngón út ra, rũ tay một chút trước khi lặp lại.',
        ],
      },
      {
        type: 'tool',
        tool: 'tuner',
        preset: { feedback: 'self' },
        caption:
          'Kéo ngón 4 trên dây La rồi kéo dây Mi buông, sau đó dùng tuner kiểm tra: hai nốt phải cùng là Mi5.',
      },
      {
        type: 'exercise',
        exerciseId: 'finger4-vs-open',
        caption:
          'Ngón 4 so với dây buông bên cạnh: Mi5 bằng ngón 4 trên dây La rồi dây Mi buông; La4 bằng ngón 4 trên dây Rê rồi dây La buông. Chạy ở chế độ Tự nghe, 60 BPM.',
      },
      {
        type: 'tip',
        title: 'Nghỉ nhiều hơn tập',
        text: 'Tập bài này tối đa vài phút mỗi lượt rồi nghỉ. Ngón út mạnh dần theo tuần, không theo giờ.',
      },
    ],
    selfCheck: [
      { id: 'pinky-curved', text: 'Ngón út của tôi cong, bấm bằng đầu ngón, không duỗi khoá.' },
      { id: 'hand-rotates', text: 'Tôi không căng duỗi ngón út: bàn tay xoay nhẹ về phía ngón út khi cần.' },
      { id: 'match-open', text: 'Tôi so được ngón 4 với dây buông bên cạnh và nghe chúng trùng nhau.' },
      { id: 'thumb-loose', text: 'Ngón cái trái vẫn lỏng, vai và cổ thả lỏng.' },
      { id: 'rest-when-tired', text: 'Tôi nghỉ ngay khi thấy mỏi, và không cố tập qua cơn đau.' },
    ],
    practice: {
      text: 'Mỗi ngày tập ngắn: đặt ngón út trên dây La, so với dây Mi buông, vài lượt rồi nghỉ. Sau đó chạy bài so sánh ngón 4 với dây buông ở chế độ Tự nghe.',
      minutes: 8,
    },
    passCriteria: [
      'Tôi so ngón 4 với dây buông bên cạnh và tự nghe hai âm trùng nhau.',
      'Tôi chạy bài "Ngón 4 so với dây buông bên cạnh (Rê trưởng)" ở 60 BPM, chế độ Tự nghe, và đạt độ chính xác từ 70%.',
      'Tay tôi không đau hay căng cứng sau khi tập.',
    ],
  },
  {
    id: '4.5',
    stage: 4,
    title: 'Giai điệu tổng hợp',
    minutes: 25,
    goals: [
      'Chơi chủ đề "Ode an die Freude" (Beethoven, 1824) trong Sol trưởng.',
      'Chơi một giai điệu đi qua ba dây, dùng mẫu "2 thấp" trên dây La (Đô tự nhiên) và đổi dây Rê ↔ La đúng nhịp.',
      'Luyến hai cặp nốt móc đơn.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Đây là bài kết Chặng 4: chủ đề của "Ode an die Freude" (Niềm vui), trích từ Giao hưởng số 9 của Beethoven năm 1824, thuộc phạm vi công cộng. Bạn chơi ở Sol trưởng và gom lại mọi thứ vừa học.',
      },
      { type: 'heading', text: 'Nhìn bài trước khi chơi' },
      {
        type: 'list',
        title: 'Những chỗ cần chú ý',
        items: [
          'Các nốt Si, Đô, Rê trên dây La: Đô dùng mẫu "2 thấp" (Đô tự nhiên). Sol là ngón 3 trên dây Rê, Rê thấp là dây Rê buông.',
          'Nốt Sol trên dây Rê bằng ngón 3; ở ô nhịp thứ 12 có nốt Rê thấp là dây Rê buông.',
          'Ở hai ô nhịp có cặp nốt móc đơn Si – Đô, mỗi cặp luyến trong một đường vĩ.',
          'Có nốt đen chấm (dài một phách rưỡi) rồi nốt móc đơn: đếm "một, hai, và, ba" — nốt móc đơn rơi đúng vào chữ "và" sau "hai".',
        ],
      },
      {
        type: 'steps',
        title: 'Tập từng đoạn',
        items: [
          'Hát hoặc ngân nhẹ giai điệu, đếm phách cùng metronome.',
          'Tập từng hai ô nhịp, thật chậm (40–50 BPM nếu cần).',
          'Tập riêng ô nhịp có luyến: Si – Đô trong một đường vĩ.',
          'Nối các đoạn lại, rồi chạy cả bài ở 60 BPM.',
        ],
      },
      {
        type: 'exercise',
        exerciseId: 'song-ode-g',
        caption:
          'Ode an die Freude, chủ đề, Sol trưởng. Bắt đầu ở 60 BPM, chế độ Tự nghe; sau đó thử chế độ Nghe để nghe mẫu rồi đàn theo.',
      },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'G3' },
        caption: 'Drone Sol để luyện tai: nghe chủ âm khi hát lại giai điệu. Dùng tai nghe nếu đang chấm bằng micro.',
      },
      {
        type: 'tip',
        title: 'Đừng vội',
        text: 'Một giai điệu quen thuộc dễ khiến bạn kéo nhanh. Giữ tempo chậm, đúng trước, nhanh sau.',
      },
      {
        type: 'warning',
        title: 'Nghỉ để tránh căng',
        text: 'Bài khá dài. Nghỉ giữa các lượt, rũ tay, xoay vai và cổ. Nếu thấy đau, dừng lại.',
      },
    ],
    selfCheck: [
      { id: 'knows-tune', text: 'Tôi hát được giai điệu và đếm đúng phách trước khi đàn.' },
      { id: 'both-patterns', text: 'Tôi dùng đúng "2 thấp" cho Đô trên dây La và đổi dây Rê ↔ La đúng nhịp, không dừng.' },
      { id: 'dotted-rhythm', text: 'Tôi giữ đúng nốt đen chấm và nốt móc đơn đi liền sau đó.' },
      { id: 'slurs-smooth', text: 'Hai cặp nốt luyến nghe liền mạch trong một đường vĩ.' },
      { id: 'relaxed', text: 'Vai, cổ, ngón cái hai tay vẫn thả lỏng.' },
    ],
    practice: {
      text: 'Tập từng đoạn hai ô nhịp rồi nối lại. Mỗi ngày chạy cả bài vài lượt ở chế độ Tự nghe, tăng tempo không quá vài BPM mỗi lần.',
      minutes: 12,
    },
    passCriteria: [
      'Tôi chạy bài "Ode an die Freude — chủ đề (Sol trưởng)" ở 60 BPM, chế độ Tự nghe, và đạt độ chính xác từ 70%.',
      'Tôi chơi được trọn bài mà không căng tay hay vai.',
    ],
  },
]
