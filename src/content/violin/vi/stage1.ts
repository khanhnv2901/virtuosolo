import type { Lesson } from '../types'

export const stage1Lessons: Lesson[] = [
  {
    id: '1.1',
    stage: 1,
    title: 'Tư thế đứng và ngồi',
    minutes: 10,
    goals: [
      'Đứng hoặc ngồi vững, thoải mái, vai thả lỏng.',
      'Nhận ra và buông các điểm căng thường gặp ở vai, cổ, đầu gối.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Mọi thứ trên violin đều dựa vào tư thế của thân người. Nếu nền móng này căng cứng, tay sẽ căng theo, và tiếng đàn sẽ nghe căng. Bài này chưa cần cầm đàn, chỉ cần học cách đứng và ngồi cho thoải mái.',
      },
      { type: 'heading', text: 'Tư thế đứng' },
      {
        type: 'steps',
        items: [
          'Đứng hai chân rộng bằng vai, bàn chân song song hoặc hơi mở ra một chút.',
          'Chia đều trọng lượng lên cả hai chân, cảm nhận cả gót lẫn nửa trước bàn chân đang chạm sàn.',
          'Đầu gối thả lỏng, đừng khoá thẳng. Chỉ cần mềm một chút.',
          'Cột sống cao tự nhiên, đầu nằm thẳng phía trên vai, mắt nhìn ngang.',
          'Nhún vai lên thật cao, rồi thả xuống. Để vai ở nơi thoải mái nhất sau khi thả.',
          'Hai tay buông xuôi, cảm nhận sức nặng của cánh tay kéo vai xuống.',
        ],
      },
      { type: 'heading', text: 'Tư thế ngồi' },
      {
        type: 'steps',
        items: [
          'Ngồi ở nửa phần mép ghế, không dựa lưng vào thành ghế.',
          'Hai bàn chân đặt phẳng trên sàn, cách nhau khoảng rộng bằng vai.',
          'Lưng thẳng tự nhiên, không gồng, không rụt.',
          'Vai thả lỏng như khi đứng, đầu gối ở tư thế thoải mái.',
        ],
      },
      {
        type: 'warning',
        title: 'Những chỗ dễ căng',
        text: 'Hãy kiểm tra lần lượt: vai có nhích lên gần tai không? Đầu gối có khoá cứng không? Hàm có nghiến không? Hơi thở có nín không? Chỉ cần nhận ra là bạn đã có thể buông ra rồi.',
      },
      {
        type: 'tip',
        title: 'Hít thở',
        text: 'Hít vào chậm, thở ra chậm, và để vai tự rơi xuống mỗi lần thở ra. Hít thở đều là cách đơn giản nhất để cơ thể thả lỏng.',
      },
      {
        type: 'p',
        text: 'Bạn có thể tập trước gương hoặc nhờ người thân chụp ảnh nhìn nghiêng để xem lưng và đầu có thẳng không. Không cần hoàn hảo, chỉ cần thoải mái và cân bằng.',
      },
    ],
    selfCheck: [
      { id: 'feet-shoulder-width', text: 'Hai chân tôi rộng bằng vai và trọng lượng chia đều.' },
      { id: 'knees-soft', text: 'Đầu gối tôi mềm, không khoá thẳng.' },
      { id: 'shoulders-down', text: 'Vai tôi thả xuống, không nhích gần tai.' },
      { id: 'sit-edge', text: 'Khi ngồi, tôi ngồi ở mép ghế và lưng thẳng tự nhiên.' },
      { id: 'breathing-free', text: 'Tôi vẫn thở đều, không nín hơi.' },
    ],
    practice: {
      text: 'Đứng đúng tư thế một phút, nhún vai rồi thả, thở sâu. Sau đó ngồi xuống đúng tư thế một phút. Làm hai lượt.',
      minutes: 5,
    },
    passCriteria: [
      'Tôi giữ được tư thế đứng và ngồi thoải mái trong một phút mà không gồng vai.',
    ],
  },
  {
    id: '1.2',
    stage: 1,
    title: 'Đặt đàn lên vai',
    minutes: 15,
    goals: [
      'Đặt đàn lên xương đòn trái với hàm tựa vào đệm cằm.',
      'Giữ đàn ở góc đúng, cuộn xoắn ngang tầm mũi hoặc cằm.',
      'Giữ được đàn vài giây mà không dùng tay trái, không nhún vai, không kẹp cổ.',
    ],
    quickSteps: [
      'Đứng hoặc ngồi đúng tư thế như Bài 1.1, hít thở, thả vai.',
      'Đưa đàn lên vai trái, đặt trên xương đòn; đệm vai làm chỗ đỡ.',
      'Quay đầu nhẹ sang trái, hạ hàm xuống tựa vào đệm cằm.',
      'Đàn chếch sang trái khoảng 45 độ so với phía trước người bạn.',
      'Cuộn xoắn ngang tầm mũi hoặc cằm, mặt đàn hơi nghiêng về phía bạn.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Đây là bài khiến nhiều người mới tập thấy khó chịu nhất, vì cây đàn lúc đầu có cảm giác lạ trên vai. Hãy kiên nhẫn: bạn chưa cần tạo ra âm thanh nào. Mục tiêu duy nhất là để đàn nằm yên và vai bạn thả lỏng.',
      },
      {
        type: 'steps',
        title: 'Cách đặt đàn',
        items: [
          'Đứng hoặc ngồi đúng tư thế như Bài 1.1. Hít thở, thả vai.',
          'Cầm đàn bằng hai tay, đưa lên phía vai trái. Đàn đặt trên xương đòn trái, đệm vai nằm giữa đàn và vai làm chỗ đỡ.',
          'Quay đầu nhẹ sang trái, hạ hàm (phần xương hàm, không phải đầu cằm) xuống tựa vào đệm cằm.',
          'Đàn hướng chếch về bên trái khoảng 45 độ so với phía trước người bạn.',
          'Cuộn xoắn nằm ngang tầm mũi hoặc cằm của bạn, mặt đàn hơi nghiêng về phía người bạn một chút.',
        ],
      },
      {
        type: 'diagram',
        id: 'posture-angle',
        caption:
          'Nhìn từ trên xuống, đàn chếch sang trái khoảng 45 độ so với phía trước. Nhìn từ bên cạnh, cuộn xoắn nằm ngang tầm mũi hoặc cằm, mặt hơi cúi về phía đàn.',
      },
      {
        type: 'warning',
        title: 'Hàm tựa, không ép cằm',
        text: 'Hàm chỉ tựa nhẹ vào đệm cằm, đừng dùng cằm ép mạnh xuống. Ép mạnh sẽ làm cổ đau, vai căng và đầu óc mệt.',
      },
      {
        type: 'warning',
        title: 'Không nhún vai, không kẹp cổ',
        text: 'Nếu bạn thấy vai tự co lên đỡ đàn, hoặc cổ nghiêng kẹp đàn thật chặt, hãy bỏ đàn xuống, thả lỏng, rồi thử lại. Điều chỉnh đệm vai hoặc đệm cằm nếu cần. Một chiếc đàn đặt đúng sẽ tự ngồi vững mà không cần gồng.',
      },
      {
        type: 'tool',
        tool: 'mirror',
        preset: { guide: 'front' },
        caption:
          'Mở gương và đứng chính diện: đường ngang vai cho bạn thấy hai vai có ngang nhau không, và vai trái có nhún lên khi bạn giữ đàn không. Quay vài giây rồi xem lại bên cạnh checklist bên dưới.',
      },
      { type: 'heading', text: 'Giữ đàn không cần tay trái' },
      {
        type: 'p',
        text: 'Khi đàn đã ở đúng vị trí, tay trái vẫn buông xuôi hoặc đỡ nhẹ ở cần đàn trong lúc bạn tìm chỗ. Sau đó thử rời tay trái ra và giữ đàn chỉ bằng vai và hàm trong vài giây. Nếu đàn trượt hoặc bạn phải gồng, hãy đặt đàn xuống, nghỉ, rồi thử lại. Tăng dần thời gian giữ.',
      },
      {
        type: 'steps',
        title: 'Bài tập giữ đàn',
        items: [
          'Đặt đàn lên vai như hướng dẫn.',
          'Nhẹ nhàng thả tay trái khỏi đàn, giữ trong vài giây.',
          'Đặt tay trái lên đỡ đàn lại, rồi hạ đàn xuống.',
          'Thả vai, hít thở và nghỉ vài giây.',
        ],
      },
      {
        type: 'tip',
        title: 'Nghỉ nhiều, mỗi lần ngắn',
        text: 'Cổ và vai cần thời gian làm quen. Giữ đàn ngắn, nghỉ nhiều lần còn tốt hơn gồng một phút dài. Nếu thấy đau, hãy dừng lại hẳn.',
      },
    ],
    selfCheck: [
      { id: 'jaw-not-chin', text: 'Tôi tựa hàm vào đệm cằm, không ép cằm xuống.' },
      { id: 'angle-45', text: 'Đàn hướng chếch trái khoảng 45 độ so với phía trước.' },
      { id: 'scroll-level', text: 'Cuộn xoắn nằm ngang tầm mũi hoặc cằm.' },
      { id: 'hold-no-hand', text: 'Tôi giữ được đàn vài giây mà không cần tay trái.' },
      { id: 'no-shrug', text: 'Vai trái tôi không nhún lên khi giữ đàn.' },
      { id: 'no-neck-clamp', text: 'Cổ tôi không bị kẹp cứng hay đau.' },
    ],
    practice: {
      text: 'Đặt đàn lên vai, giữ vài giây không dùng tay trái, rồi đặt xuống và thả lỏng. Lặp lại khoảng năm lần, mỗi lần kiểm tra vai và cổ. Dừng ngay nếu thấy đau.',
      minutes: 8,
    },
    passCriteria: [
      'Tôi giữ được đàn đúng vị trí vài giây không cần tay trái, mà vai và cổ vẫn thoải mái.',
    ],
  },
  {
    id: '1.3',
    stage: 1,
    title: 'Gảy dây buông (pizzicato)',
    minutes: 20,
    goals: [
      'Gảy từng dây buông bằng ngón trỏ phải với tay đặt đúng chỗ.',
      'Gọi đúng tên từng dây khi nghe tiếng.',
      'Gảy đều theo metronome 60 BPM.',
    ],
    quickSteps: [
      'Đặt đàn như Bài 1.2, hoặc tạm giữ đàn nằm ngang trước ngực.',
      'Ngón cái phải tì vào cạnh mặt phím làm điểm tựa cho bàn tay.',
      'Gảy bằng phần thịt đầu ngón trỏ phải: kéo nhẹ ngang dây rồi thả.',
      'Nghe tiếng ngân của dây rồi mới gảy dây tiếp theo.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Cuối cùng chúng ta cũng nghe được tiếng đàn! Gảy dây bằng ngón tay gọi là pizzicato. Dây buông (open string) là dây đàn để nguyên, chưa dùng ngón tay trái bấm. Đây là cách an toàn và dễ nhất để bắt đầu làm quen với âm thanh của từng dây.',
      },
      { type: 'heading', text: 'Cách gảy' },
      {
        type: 'steps',
        items: [
          'Đặt đàn đúng tư thế như Bài 1.2, hoặc tạm thời giữ đàn nằm ngang trước ngực bằng tay trái nếu bạn chưa quen.',
          'Đặt ngón cái phải tì vào cạnh mặt phím để làm điểm tựa cho bàn tay.',
          'Dùng ngón trỏ phải gảy dây, kéo nhẹ ngang qua dây rồi thả.',
          'Gảy bằng phần thịt của đầu ngón tay, không bằng móng. Móng cần cắt ngắn.',
          'Nghe tiếng ngân của dây, rồi gảy dây tiếp theo.',
        ],
      },
      {
        type: 'warning',
        title: 'Gảy nhẹ',
        text: 'Gảy quá mạnh làm dây đập vào mặt phím và nghe lạch cạch, đồng thời làm tay căng. Hãy gảy nhẹ nhàng, thả lỏng cổ tay và ngón cái.',
      },
      { type: 'heading', text: 'Gọi tên từng dây' },
      {
        type: 'p',
        text: 'Gảy lần lượt bốn dây từ trầm đến cao: G, D, A, E (Sol, Rê, La, Mi). Gảy dây nào thì đọc to tên dây đó. Cố nhớ cảm giác âm thanh: dây G trầm và dày, dây E cao và mảnh.',
      },
      {
        type: 'tool',
        tool: 'tuner',
        preset: { feedback: 'self' },
        caption:
          'Trò chơi đoán dây: tuner được đặt ở chế độ tự nghe nên kim bị ẩn khi bạn gảy. Hãy nhắm mắt hoặc bịt màn hình, gảy một dây, đoán tên rồi kiểm tra kết quả. Mục tiêu là luyện tai, không phải đọc màn hình.',
      },
      {
        type: 'steps',
        title: 'Cách chơi đoán dây',
        items: [
          'Chọn ngẫu nhiên một dây (nhắm mắt cũng được), gảy một lần.',
          'Nói to bạn nghĩ đó là dây nào.',
          'Nhìn kết quả trên tuner để kiểm tra.',
          'Lặp lại với dây khác. Nếu hay nhầm hai dây nào, gảy luân phiên hai dây đó nhiều lần để nghe sự khác biệt.',
        ],
      },
      { type: 'heading', text: 'Gảy theo nhịp' },
      {
        type: 'tool',
        tool: 'metronome',
        preset: { bpm: 60 },
        caption:
          'Metronome ở 60 nhịp mỗi phút, tức một tiếng mỗi giây. Gảy một dây theo từng tiếng tích. Đừng gấp, chậm và đều là đủ.',
      },
      {
        type: 'steps',
        items: [
          'Bật metronome 60 BPM.',
          'Chọn dây A và gảy một tiếng đúng vào mỗi tiếng tích.',
          'Gảy bốn lần rồi nghỉ bốn nhịp, lặp lại.',
          'Chuyển sang dây D, G, E, mỗi dây thực hiện tương tự.',
        ],
      },
      {
        type: 'tip',
        title: 'Thả lỏng cổ tay và vai',
        text: 'Khi gảy, kiểm tra vai có nhún lên không, cổ tay có cứng không. Nếu có, ngừng một nhịp, thả lỏng rồi gảy tiếp.',
      },
    ],
    selfCheck: [
      { id: 'thumb-fingerboard', text: 'Ngón cái phải tôi tì vào cạnh mặt phím.' },
      { id: 'index-plucks', text: 'Tôi gảy bằng phần thịt ngón trỏ, nhẹ nhàng và không kêu lạch cạch.' },
      { id: 'name-strings-ear', text: 'Tôi đoán đúng tên dây bằng tai hầu hết các lần.' },
      { id: 'on-the-beat', text: 'Tôi gảy đúng vào tiếng tích ở 60 BPM.' },
      { id: 'relaxed-while-plucking', text: 'Vai và cổ tay tôi vẫn thả lỏng khi gảy.' },
    ],
    practice: {
      text: 'Mỗi dây gảy theo metronome 60 BPM, bốn lần mỗi dây, rồi chơi trò đoán dây với tuner ở chế độ tự nghe năm lượt. Nghỉ nếu thấy mỏi.',
      minutes: 10,
    },
    passCriteria: [
      'Tôi gọi đúng tên ít nhất ba trong bốn dây khi nghe tiếng mà không nhìn màn hình.',
      'Tôi gảy đều theo metronome 60 BPM bốn nhịp liên tiếp trên một dây.',
    ],
  },
  {
    id: '1.4',
    stage: 1,
    title: 'Tay trái thả lỏng',
    minutes: 15,
    goals: [
      'Đặt tay trái quanh cần đàn với cổ tay thẳng, không bóp cần.',
      'Giữ ngón cái đối diện khoảng ngón trỏ, khuỷu tay ở dưới thân đàn.',
    ],
    quickSteps: [
      'Cần đàn tựa nhẹ vào cạnh gốc ngón trỏ và đầu ngón cái; chừa khoảng trống ở kẽ tay.',
      'Cổ tay giữ thẳng với cẳng tay, không gập vào để đỡ cần đàn.',
      'Ngón cái ở phía đối diện, khoảng ngón trỏ: mềm, hơi cong, không ấn mạnh.',
      'Các ngón còn lại hơi cong, treo nhẹ phía trên dây, chưa bấm.',
      'Khuỷu tay trái đưa vào dưới thân đàn, không để tay giơ ra ngoài.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Tay trái sẽ làm việc nhiều nhất về sau, khi bạn bắt đầu bấm nốt. Vì vậy ngay bây giờ mình tập cho nó thói quen đúng: nhẹ nhàng, thả lỏng và không bóp cần đàn. Bài này vẫn chưa bấm nốt nào.',
      },
      {
        type: 'steps',
        title: 'Đặt tay trái',
        items: [
          'Đặt đàn lên vai đúng tư thế như Bài 1.2.',
          'Đưa tay trái lên. Cần đàn tựa nhẹ vào cạnh gốc ngón trỏ và đầu ngón cái; giữa cần đàn và kẽ ngón cái–trỏ có một khoảng trống nhỏ, đừng để cần đàn lọt xuống kẽ tay.',
          'Cổ tay giữ thẳng với cẳng tay, không gập vào để đỡ cần đàn.',
          'Ngón cái đặt ở phía đối diện khoảng ngón trỏ, mềm và hơi cong, không ấn mạnh.',
          'Các ngón còn lại hơi cong tự nhiên, treo nhẹ phía trên các dây, chưa bấm.',
          'Khuỷu tay trái đưa vào phía dưới thân đàn, không để tay giơ ra ngoài.',
        ],
      },
      {
        type: 'diagram',
        id: 'left-wrist',
        caption:
          'Bên trái: cổ tay thẳng với cẳng tay, cần đàn tựa nhẹ vào cạnh gốc ngón trỏ và đầu ngón cái, còn một khoảng trống nhỏ phía trên kẽ tay. Bên phải: cổ tay gập, cần đàn lọt xuống kẽ ngón cái–trỏ và bị bóp chặt.',
      },
      {
        type: 'warning',
        title: 'Không bóp cần đàn',
        text: 'Nếu cần đàn bị bóp chặt giữa ngón cái và ngón trỏ, bàn tay sẽ nhanh mỏi và đau, sau này ngón tay cũng không di chuyển được. Hãy để tay đỡ nhẹ như cầm một chú chim nhỏ.',
      },
      {
        type: 'warning',
        title: 'Cổ tay không gập',
        text: 'Cổ tay gập vào để đỡ cần đàn là lỗi rất hay gặp. Nếu thấy cổ tay bị gập, hãy hạ tay xuống, thả lỏng và đặt lại.',
      },
      {
        type: 'tool',
        tool: 'mirror',
        preset: { guide: 'front' },
        caption:
          'Đứng chính diện trước gương: bạn nhìn thấy khuỷu tay trái có nằm dưới thân đàn không, và vai có nhún lên không. Quay vài giây rồi đối chiếu với checklist.',
      },
      { type: 'heading', text: 'Bài tập thả lỏng' },
      {
        type: 'steps',
        items: [
          'Giữ tay trái đúng vị trí vài giây.',
          'Thả tay xuống, lắc nhẹ cho các ngón tay mềm ra.',
          'Đặt lại tay lên cần đàn, kiểm tra từng điểm: cổ tay thẳng, ngón cái mềm, khuỷu tay vào trong.',
          'Lặp lại vài lần, mỗi lần nhẹ nhàng hơn lần trước.',
        ],
      },
      {
        type: 'tip',
        title: 'Cảm giác nhẹ',
        text: 'Hãy hình dung bàn tay đang đặt trên một vật nhẹ và dễ vỡ. Nếu bạn thấy cơ bắp tay đang gồng, đó là dấu hiệu cần buông bớt.',
      },
    ],
    selfCheck: [
      { id: 'wrist-straight', text: 'Cổ tay trái tôi thẳng, không gập vào để đỡ cần đàn.' },
      { id: 'thumb-opposite-index', text: 'Ngón cái trái đối diện khoảng ngón trỏ.' },
      { id: 'can-dan-khong-lot-ke-tay', text: 'Giữa cần đàn và kẽ ngón cái–trỏ còn một khoảng trống nhỏ, cần đàn không lọt xuống kẽ tay.' },
      { id: 'no-squeeze', text: 'Tôi không bóp cần đàn, tay tôi vẫn cảm thấy nhẹ.' },
      { id: 'elbow-under', text: 'Khuỷu tay trái nằm dưới thân đàn, không dang ra.' },
      { id: 'fingers-curved', text: 'Các ngón tay trái cong tự nhiên, không duỗi cứng.' },
    ],
    practice: {
      text: 'Đặt đàn lên vai, đặt tay trái đúng vị trí, giữ vài giây rồi thả tay xuống lắc nhẹ. Lặp lại khoảng năm lần, thả lỏng giữa các lần.',
      minutes: 5,
    },
    passCriteria: [
      'Tôi đặt tay trái đúng vị trí mà không bóp cần, cổ tay thẳng và khuỷu tay ở dưới thân đàn.',
    ],
  },
]
