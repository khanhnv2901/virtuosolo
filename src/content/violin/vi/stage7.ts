import type { Block, Lesson } from '../types'

const PLAYER_TIP =
  'Hãy nghe mẫu ở chế độ "Nghe" trước, tập vài lượt với "Nhìn" để biết nốt nào hay lệch, rồi chuyển sang "Tự nghe" để tai tự lo. Với bài rung ngón, máy chấm lấy đỉnh của nhịp rung làm cao độ nốt. Nghỉ giữa các lượt, và dừng hẳn nếu tay hay cổ bị đau.'

/** Cảnh báo chung của mọi bài Chặng 7 (SPEC §12.6). */
const SAFETY: Block = {
  type: 'warning',
  title: 'Tập ngắn và dừng khi đau',
  text: 'Trong tuần đầu, tập rung ngón tối đa 5 phút mỗi lượt, rồi nghỉ. Dừng ngay nếu thấy đau hoặc mỏi ở cổ tay, ngón cái hay cẳng tay. Nếu vai hoặc hàm căng lên, dừng lại, thả lỏng, rồi làm chậm hơn. Rung ngón là kỹ thuật rất dễ gây căng cứng khi tự học, nên chậm và nhẹ luôn tốt hơn.',
}

export const stage7Lessons: Lesson[] = [
  {
    id: '7.1',
    stage: 7,
    title: 'Rung ngón là gì; động tác không có đàn',
    minutes: 20,
    goals: [
      'Hiểu rung ngón là cao độ dao động nhẹ và đều: lùi xuống thấp một chút rồi trở về.',
      'Làm được động tác rung từ cổ tay và bàn tay, chưa cần đàn.',
      'Để bụng ngón lăn tới lui, khớp đầu ngón mềm, ngón cái thả lỏng.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Rung ngón là cao độ của nốt dao động nhẹ và đều, làm tiếng đàn ấm và "sống" hơn một nốt thẳng. Nghe kỹ, cao độ không đi lên rồi xuống mà đi từ cao độ đúng lùi xuống thấp một chút rồi trở về, lặp lại đều đặn. Người mới thường rung khoảng 4 – 6 lần mỗi giây.',
      },
      {
        type: 'p',
        text: 'Có nhiều cách rung. Ở chặng này bạn học rung từ cổ tay và bàn tay. Có một kiểu rung khác đi từ cánh tay, nhưng giáo trình này không dạy song song hai kiểu: học một cách cho chắc đã.',
      },
      SAFETY,
      { type: 'heading', text: 'Động tác không có đàn' },
      {
        type: 'steps',
        items: [
          'Giơ tay trái lên như đang cầm cần đàn, ngón cái thả lỏng. Cổ tay mềm, không gồng.',
          'Đưa bàn tay tới lui từ cổ tay, như vẫy nhẹ "tạm biệt", theo hướng dọc cần đàn (về phía cuộn xoắn rồi về). Làm thật chậm và nhẹ.',
          'Đặt đầu ngón 2 lên cẳng tay phải, thay cho dây đàn. Để bụng ngón lăn tới lui trên da, khớp đầu ngón mềm. Đầu ngón không trượt trên da: chỉ bụng ngón lăn.',
          'Ngón cái vẫn thả lỏng, không bóp. Vai và hàm cũng lỏng.',
          'Đếm chậm trong đầu cho nhịp lăn đều. Khi thấy mỏi, dừng và nghỉ.',
        ],
      },
      {
        type: 'diagram',
        id: 'vibrato-motion',
        caption: 'Trên: đầu ngón nhìn nghiêng, bụng ngón lăn về phía cuộn xoắn rồi về. Dưới: cao độ theo thời gian; rung đi xuống từ cao độ đúng rồi trở về, không vượt lên trên.',
      },
      {
        type: 'tool',
        tool: 'mirror',
        preset: { guide: 'side' },
        caption: 'Gương camera, góc nhìn nghiêng: xem cổ tay có gập cứng không và bàn tay có đưa tới lui nhẹ nhàng không.',
      },
      {
        type: 'tip',
        title: 'Bài này chưa cần đàn',
        text: 'Hãy làm quen với động tác trước khi cầm đàn. Nếu cổ tay mỏi, bạn đang làm quá mạnh hoặc quá lâu: giảm biên độ và nghỉ.',
      },
    ],
    selfCheck: [
      { id: 'what-is-vibrato', text: 'Tôi giải thích được rung ngón là cao độ lùi xuống nhẹ rồi trở về, không vượt lên trên.' },
      { id: 'wrist-loose', text: 'Cổ tay tôi mềm khi đưa bàn tay tới lui, không gập cứng.' },
      { id: 'pad-rolls', text: 'Bụng ngón lăn tới lui trên cẳng tay, đầu ngón không trượt, khớp đầu ngón mềm.' },
      { id: 'thumb-loose', text: 'Ngón cái thả lỏng, không bóp.' },
      { id: 'no-tension', text: 'Vai và hàm không căng, tay không đau.' },
      { id: 'time-limit', text: 'Tôi nhớ chỉ tập rung ngón tối đa 5 phút mỗi lượt trong tuần đầu.' },
    ],
    practice: {
      text: 'Làm động tác không đàn ở tốc độ chậm: vẫy cổ tay nhẹ, rồi để bụng ngón 2 lăn trên cẳng tay phải. Làm vài lượt ngắn, nghỉ giữa các lượt, tổng cộng không quá 5 phút.',
      minutes: 5,
    },
    passCriteria: [
      'Tôi làm được động tác lăn bụng ngón đều đặn ít nhất 10 giây liền mà cổ tay vẫn mềm.',
      'Ngón cái thả lỏng, vai và hàm không căng, tay không đau.',
    ],
  },
  {
    id: '7.2',
    stage: 7,
    title: 'Động tác trên đàn, chưa kéo vĩ',
    minutes: 20,
    goals: [
      'Đưa động tác rung lên đàn ở thế 3, dây La, không kéo vĩ.',
      'Dùng gốc bàn tay chạm nhẹ vai đàn làm mốc.',
      'Lăn bụng ngón về phía cuộn xoắn rồi về, đầu ngón không trượt trên dây.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Rung ngón khó nhất ở chỗ không có điểm tựa. Vì vậy bạn bắt đầu ở thế 3 trên dây La (đã học ở Bài 6.1): ở đó gốc bàn tay chạm nhẹ vai đàn, cho bạn một mốc dễ cảm nhận. Bài này chưa kéo vĩ, để tay và tai không phải lo hai việc cùng lúc.',
      },
      SAFETY,
      {
        type: 'steps',
        title: 'Ba bước, mỗi bước một động tác',
        items: [
          '"Lau dây": đặt ngón 2 chạm nhẹ lên dây La ở chỗ Mi (E5), không bấm xuống. Cả bàn tay trượt tới lui vài cm như đang lau dây, cổ tay mềm.',
          'Bấm ngón 2 vào Mi (E5). Giữ ngón, để bụng ngón lăn về phía cuộn xoắn rồi lăn về. Đầu ngón không trượt trên dây, khớp đầu ngón mềm.',
          'Đếm chậm: mỗi tiếng đếm là một lần lăn đi và về. Làm đều rồi mới nhanh dần.',
        ],
      },
      {
        type: 'tip',
        title: 'Mốc, không phải chỗ tựa',
        text: 'Gốc bàn tay chỉ chạm nhẹ vào vai đàn để biết tay đang ở đâu. Đừng tì hay đè vào đó. Ngón cái thả lỏng, không bóp cần.',
      },
      {
        type: 'tool',
        tool: 'mirror',
        preset: { guide: 'side' },
        caption: 'Gương camera, góc nhìn nghiêng: kiểm tra cổ tay không gập, ngón cái không bóp cần và vai không nhún.',
      },
      {
        type: 'warning',
        title: 'Không đau thì mới tiếp tục',
        text: 'Nếu ngón 2 bị kẹt, hoặc bạn thấy phải bóp cần để rung, dừng lại. Đó là dấu hiệu bạn đang gồng: giảm biên độ, làm chậm lại, rồi thử lại.',
      },
    ],
    selfCheck: [
      { id: 'landmark', text: 'Gốc bàn tay chạm nhẹ vai đàn ở thế 3 làm mốc, tôi không tì vào đó.' },
      { id: 'wipe', text: 'Tôi làm được "lau dây": ngón 2 chạm nhẹ, cả bàn tay đưa tới lui vài cm.' },
      { id: 'pad-roll', text: 'Khi bấm Mi (E5), bụng ngón lăn về phía cuộn xoắn rồi về, đầu ngón không trượt.' },
      { id: 'count', text: 'Tôi đếm chậm được: mỗi tiếng đếm một lần lăn, đều tay.' },
      { id: 'thumb-loose', text: 'Ngón cái không bóp cần; vai và hàm không căng.' },
      { id: 'time-limit', text: 'Tôi tập tối đa 5 phút mỗi lượt và dừng khi mỏi hoặc đau.' },
    ],
    practice: {
      text: 'Ở thế 3 trên dây La, không kéo vĩ: làm "lau dây", rồi bấm ngón 2 vào Mi và lăn bụng ngón theo nhịp đếm chậm. Nghỉ giữa các lượt, tổng cộng không quá 5 phút.',
      minutes: 5,
    },
    passCriteria: [
      'Tôi làm được ba bước (lau dây, lăn bụng ngón trên Mi, đếm chậm) mà đầu ngón không trượt trên dây.',
      'Ngón cái thả lỏng, vai và hàm không căng, tay không đau.',
    ],
  },
  {
    id: '7.3',
    stage: 7,
    title: 'Nhịp rung đều theo metronome',
    minutes: 25,
    goals: [
      'Kéo vĩ nốt tròn Mi5 và rung theo nhịp đếm: 2, rồi 3, rồi 4 nhịp rung mỗi phách.',
      'Dùng Máy đo rung ngón ở chế độ "Theo nhịp" để thấy mình rung đều hay chưa.',
      'Kiểm tra đỉnh rung bằng dây Mi buông.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Bây giờ bạn kéo vĩ. Nốt tập là Mi5 (E5, ngón 2, dây La, thế 3), nốt tròn kéo suốt một ô nhịp. Nốt này trùng với dây Mi buông, nên bạn có một chuẩn để so: đỉnh của nhịp rung phải chạm lại cao độ của dây Mi buông, vì rung đi xuống từ cao độ đúng.',
      },
      SAFETY,
      {
        type: 'steps',
        title: 'Từ chậm đến đều',
        items: [
          'Đặt metronome 60 BPM. Mỗi tiếng click rung 2 nhịp (hai lần lăn mỗi phách). Giữ cho các nhịp đều nhau.',
          'Khi đều, tăng lên 3 nhịp rung mỗi phách, rồi 4 nhịp mỗi phách, vẫn ở 60 BPM.',
          'Khi 4 nhịp mỗi phách ở 60 BPM đã đều, tăng tốc lên 72, rồi 80 BPM.',
          'Thỉnh thoảng chơi Mi buông rồi Mi bằng ngón 2 để kiểm tra: đỉnh rung có chạm lại Mi buông không.',
        ],
      },
      {
        type: 'tool',
        tool: 'vibrato',
        preset: { bpm: 60, pulses: 2 },
        caption: 'Máy đo rung ngón ở chế độ "Theo nhịp": đặt BPM và số nhịp rung mỗi phách, bật nhịp đếm rồi kéo Mi5. Máy báo "Khớp nhịp" khi tần số đo được sai lệch dưới 0,4 Hz so với tần số mong muốn.',
      },
      {
        type: 'exercise',
        exerciseId: 'vib-pulse-e5',
        caption: 'Mi5 (ngón 2, dây La, thế 3), nốt tròn lặp 8 ô nhịp, 60 BPM (chỉnh được 40 – 80). Bản nhạc ghi "vib." trên các nốt dài.',
      },
      {
        type: 'tip',
        title: 'Nếu máy chưa thấy rung',
        text: 'Máy chỉ báo "chưa thấy rung" khi dao động quá nhỏ (dưới khoảng 10 cent) hoặc quá chậm hay quá nhanh để là nhịp rung. Nếu nhịp rung còn lúc nhanh lúc chậm, máy vẫn hiện số đo và ghi "Chưa đều". Thử cho bụng ngón lăn rộng hơn một chút, nhưng không gồng. Độ rộng tốt khoảng 15 – 40 cent.',
      },
      { type: 'tip', title: 'Về trình chơi', text: PLAYER_TIP },
    ],
    selfCheck: [
      { id: 'pulses-2-3-4', text: 'Tôi rung được 2, rồi 3, rồi 4 nhịp mỗi phách theo metronome ở 60 BPM.' },
      { id: 'even', text: 'Các nhịp rung đều nhau, không lúc nhanh lúc chậm.' },
      { id: 'width', text: 'Độ rộng đo được khoảng 15 – 40 cent (không hẹp quá, không rộng quá).' },
      { id: 'top-on-open-e', text: 'Đỉnh rung chạm lại cao độ của dây Mi buông, không vượt lên trên.' },
      { id: 'no-tension', text: 'Ngón cái lỏng, vai và hàm không căng, tay không đau.' },
      { id: 'time-limit', text: 'Tôi tập tối đa 5 phút mỗi lượt và nghỉ giữa các lượt.' },
    ],
    practice: {
      text: 'Ở 60 BPM, rung 2, 3 rồi 4 nhịp mỗi phách trên Mi5 với Máy đo rung ngón ở chế độ "Theo nhịp". Khi 4 nhịp đã đều mới thử 72 BPM. Mỗi lượt không quá 5 phút, nghỉ giữa các lượt.',
      minutes: 5,
    },
    passCriteria: [
      'Với Máy đo rung ngón, 4 nhịp rung mỗi phách ở 60 BPM báo "Khớp nhịp" và "Đều" trong 4 phách liền nhau, độ rộng đo được 15 – 40 cent.',
      'Tay trái tôi thả lỏng, không đau, không bóp cần.',
    ],
  },
  {
    id: '7.4',
    stage: 7,
    title: 'Rung liên tục; các ngón khác và thế 1',
    minutes: 25,
    goals: [
      'Bỏ đếm và để rung liên tục, khoảng 4,5 – 6 lần mỗi giây.',
      'Rung bằng lần lượt ngón 1, 2, 3 (rồi 4, hẹp hơn) ở thế 3 trên dây La và dây Rê.',
      'Đưa rung ngón về thế 1, nơi bàn tay không có vai đàn làm mốc.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Đến đây bạn bỏ metronome và để nhịp rung chạy liên tục, đều, khoảng 4,5 – 6 lần mỗi giây. Rồi bạn thử trên các ngón khác, và cuối cùng ở thế 1, chỗ bàn tay không còn vai đàn làm mốc nên khó hơn.',
      },
      SAFETY,
      {
        type: 'steps',
        title: 'Thứ tự tập',
        items: [
          'Ở thế 3 trên dây La: rung lần lượt ngón 1 (Rê), 2 (Mi), 3 (Fa♯), rồi ngón 4 (Sol). Ngón 4 rung hẹp hơn là bình thường.',
          'Cũng ở thế 3 trên dây Rê: ngón 1 (Sol), 2 (La), 3 (Si).',
          'Chuyển về thế 1 trên dây La: ngón 1 (Si), 2 (Đô♯), 3 (Rê). Bàn tay không tựa vai đàn, nên cổ tay phải mềm hơn nữa.',
          'Với mỗi nốt: kéo vĩ nốt tròn, bắt đầu thẳng rồi rung. Ở giai đoạn đầu, nốt bắt đầu không rung rồi mới rung là bình thường.',
        ],
      },
      {
        type: 'tool',
        tool: 'vibrato',
        caption: 'Máy đo rung ngón ở chế độ tự do: kéo một nốt dài, rung, và xem tần số, độ rộng, độ đều. Hướng tới 4,5 – 6 Hz.',
      },
      {
        type: 'exercise',
        exerciseId: 'vib-long-a-pos3',
        caption: 'Dây La ở thế 3: Rê – Mi – Fa♯ – Sol rồi xuống, nốt tròn, ngón 1 – 4, rung ở mỗi nốt. Ngón 4 rung hẹp hơn là bình thường.',
      },
      {
        type: 'exercise',
        exerciseId: 'vib-long-d-pos3',
        caption: 'Dây Rê ở thế 3: Sol – La – Si rồi xuống, nốt tròn, ngón 1 – 3, rung ở mỗi nốt.',
      },
      {
        type: 'exercise',
        exerciseId: 'vib-long-a-pos1',
        caption: 'Dây La ở thế 1: Si – Đô♯ – Rê rồi xuống, nốt tròn, ngón 1 – 3. Thế 1 khó hơn vì bàn tay không tựa vai đàn.',
      },
      { type: 'tip', title: 'Về trình chơi', text: PLAYER_TIP },
    ],
    selfCheck: [
      { id: 'continuous', text: 'Tôi rung liên tục, đều, không cần đếm, khoảng 4,5 – 6 lần mỗi giây.' },
      { id: 'fingers-123', text: 'Tôi rung được bằng ngón 1, 2 và 3 ở thế 3 trên dây La và dây Rê.' },
      { id: 'finger-4', text: 'Với ngón 4 tôi rung hẹp hơn và không gồng.' },
      { id: 'position-1', text: 'Tôi rung được ở thế 1 trên dây La, dù không có vai đàn làm mốc.' },
      { id: 'top-pitch', text: 'Đỉnh rung vẫn ở đúng cao độ, rung đi xuống rồi về, không vượt lên.' },
      { id: 'no-tension', text: 'Ngón cái lỏng, vai và hàm không căng, tay không đau; tôi tập tối đa 5 phút mỗi lượt.' },
    ],
    practice: {
      text: 'Mỗi lượt chọn một bài (dây La thế 3, dây Rê thế 3 hoặc dây La thế 1) và kéo chậm, rung ở từng nốt, xem Máy đo rung ngón. Không quá 5 phút mỗi lượt, nghỉ giữa các lượt.',
      minutes: 5,
    },
    passCriteria: [
      'Tôi chạy bài "Rung trên dây La ở thế 3: Rê – Mi – Fa♯ – Sol" ở 50 BPM, chế độ "Tự nghe", với độ chính xác từ 65% trở lên.',
      'Tôi chạy bài "Rung trên dây La ở thế 1: Si – Đô♯ – Rê" ở 50 BPM, chế độ "Tự nghe", với độ chính xác từ 60% trở lên.',
      'Máy đo rung ngón cho tần số khoảng 4,5 – 6 Hz, và tay không đau.',
    ],
  },
  {
    id: '7.5',
    stage: 7,
    title: 'Rung ngón trong giai điệu',
    minutes: 25,
    goals: [
      'Rung trên các nốt dài cuối câu của «Ode an die Freude» ở thế 3, để nốt ngắn thẳng.',
      'Nghe lại bản tự quay để đánh giá nhịp rung có đều không.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Bạn đã biết giai điệu này ở thế 3 (Bài 6.4). Bây giờ thêm rung ngón vào, nhưng chỉ trên các nốt dài cuối câu. Các nốt ngắn để thẳng: rung cần thời gian để vào nhịp và không phải nốt nào cũng cần rung.',
      },
      SAFETY,
      {
        type: 'steps',
        title: 'Cách tập',
        items: [
          'Chơi bản thế 3 không rung ở 60 BPM trước để chắc nốt và ngón.',
          'Tìm các nốt dài cuối câu (bản nhạc ghi "vib." phía trên). Chỉ rung ở những nốt đó.',
          'Bắt đầu nốt thẳng, rồi vào rung nhẹ; đỉnh rung vẫn ở đúng cao độ. Hết nốt dài thì trở về nốt thẳng.',
          'Tự quay một lượt bằng công cụ Gương rồi xem lại: nhịp rung có đều không, cổ tay có mềm không, vai có nhún không.',
        ],
      },
      {
        type: 'tool',
        tool: 'mirror',
        preset: { guide: 'side' },
        caption: 'Gương camera, góc nhìn nghiêng: tự quay một lượt rồi xem lại để đánh giá nhịp rung, cổ tay và vai.',
      },
      {
        type: 'tip',
        title: 'Máy chấm hiểu rung ngón',
        text: 'Ở các bài có cờ rung ngón, máy lấy đỉnh của nhịp rung làm cao độ của nốt (vì rung đi xuống từ cao độ đúng), nên nốt rung đúng không bị tính là thấp. Nốt không rung vẫn chấm như thường.',
      },
      {
        type: 'exercise',
        exerciseId: 'song-ode-g-pos3-vib',
        caption: 'Ode an die Freude (Beethoven, 1824), chủ đề ở Sol trưởng, thế 3, cùng nốt với Bài 6.4. Rung trên các nốt dài cuối câu; 60 BPM, hạ xuống 40 BPM nếu cần.',
      },
      { type: 'tip', title: 'Về trình chơi', text: PLAYER_TIP },
    ],
    selfCheck: [
      { id: 'long-notes-only', text: 'Tôi rung trên các nốt dài cuối câu và để các nốt ngắn thẳng.' },
      { id: 'top-pitch', text: 'Nốt rung vẫn đúng cao độ: đỉnh rung ở đúng nốt, không vượt lên.' },
      { id: 'even-vibrato', text: 'Khi nghe lại bản tự quay, nhịp rung trên các nốt dài đều.' },
      { id: 'whole-tune', text: 'Tôi chơi trọn giai điệu ở thế 3 mà không tuột về thế 1.' },
      { id: 'no-tension', text: 'Tay, vai và hàm thả lỏng cả bài, không đau.' },
      { id: 'time-limit', text: 'Phần rung ngón tôi tập không quá 5 phút mỗi lượt.' },
    ],
    practice: {
      text: 'Chơi từng câu: nốt thẳng trước, rồi thêm rung ở nốt dài cuối câu. Phần tập rung ngón không quá 5 phút mỗi lượt, nghỉ giữa các lượt. Cuối cùng chạy cả bài ở 60 BPM, chế độ Tự nghe.',
      minutes: 8,
    },
    passCriteria: [
      'Tôi chạy bài "Ode an die Freude — chủ đề (Sol trưởng, thế 3, có rung ngón)" ở 60 BPM, chế độ "Tự nghe", với độ chính xác từ 65% trở lên.',
      'Tôi tự đánh giá nhịp rung trên các nốt dài là đều, và tay không đau.',
    ],
  },
]
