import type { Lesson } from '../types'

export const stage2Lessons: Lesson[] = [
  {
    id: '2.1',
    stage: 2,
    title: 'Cầm vĩ',
    minutes: 15,
    goals: [
      'Cầm bút chì đúng thế tay vĩ trước khi cầm vĩ thật.',
      'Đặt từng ngón vào đúng chỗ trên vĩ: ngón cái cong, ngón út cong, các ngón còn lại ôm thân vĩ.',
      'Nhận ra và sửa các lỗi cầm vĩ thường gặp.',
    ],
    quickSteps: [
      'Thả lỏng bàn tay phải, để các ngón cong tự nhiên.',
      'Ngón cái cong, đầu ngón tì mềm vào chỗ tiếp giáp giữa gốc vĩ và thân vĩ.',
      'Ngón giữa và ngón áp út ôm qua thân vĩ, đối diện ngón cái.',
      'Ngón trỏ tựa vào thân vĩ ở đốt giữa của ngón, hơi nghiêng.',
      'Ngón út cong, đứng trên đỉnh thân vĩ, chạm nhẹ vào thân.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Cách cầm vĩ quyết định gần như toàn bộ chất lượng tiếng đàn sau này. Hãy cầm vĩ như cầm một con chim nhỏ: đủ chắc để không rơi, đủ nhẹ để không làm nó đau. Vĩ phải được cầm thả lỏng bằng những ngón tay cong mềm.',
      },
      { type: 'heading', text: 'Tập với bút chì trước' },
      {
        type: 'p',
        text: 'Cây vĩ thật có phần gốc vĩ nặng và cồng kềnh, nên mình tập trước với một cây bút chì cho nhẹ nhàng. Hãy thực hiện các bước bên dưới với bút chì. Sau đó làm lại y hệt với vĩ thật.',
      },
      {
        type: 'diagram',
        id: 'bow-hold',
        caption:
          'Thế tay cầm vĩ. Chú ý ngón cái cong, đầu ngón cái tì vào chỗ tiếp giáp giữa gốc vĩ và thân vĩ. Ngón giữa và ngón áp út ôm thân vĩ, đối diện ngón cái. Ngón trỏ tựa ở đốt giữa, hơi nghiêng. Ngón út cong, đứng trên đỉnh thân vĩ.',
      },
      {
        type: 'steps',
        title: 'Đặt từng ngón',
        items: [
          'Thả lỏng bàn tay phải, để các ngón cong tự nhiên như khi bạn buông tay xuống.',
          'Ngón cái: cong, đặt đầu ngón vào chỗ tiếp giáp giữa gốc vĩ và thân vĩ. Đầu ngón cái tì vào, giữ mềm.',
          'Ngón giữa và ngón áp út: đặt ôm qua thân vĩ, ở phía đối diện với ngón cái.',
          'Ngón trỏ: tựa vào thân vĩ ở đốt giữa của ngón, hơi nghiêng một chút.',
          'Ngón út: cong, đứng trên đỉnh thân vĩ, đầu ngón út chạm nhẹ vào thân.',
          'Nhìn lại bàn tay: các ngón có cong và mềm không? Cổ tay có thả lỏng không?',
        ],
      },
      {
        type: 'warning',
        title: 'Lỗi thường gặp',
        text: 'Ngón cái duỗi thẳng hoặc bị khoá cứng. Ngón út duỗi thẳng ra ngoài. Nắm chặt vĩ như nắm cái búa. Cả ba lỗi này đều làm tay căng, hãy để ngón cái và ngón út luôn cong mềm.',
      },
      {
        type: 'warning',
        title: 'Không chạm vào lông vĩ',
        text: 'Khi đặt ngón, hãy để ý các ngón tay không chạm vào lông vĩ. Nếu ngón trỏ hoặc ngón cái lỡ chạm, hãy chỉnh lại để chỉ tiếp xúc với thân vĩ.',
      },
      { type: 'heading', text: 'Bài tập thả lỏng' },
      {
        type: 'steps',
        items: [
          'Cầm bút chì (hoặc vĩ) đúng thế, giữ vài giây.',
          'Thả ra, lắc tay cho các ngón tay mềm.',
          'Cầm lại, lần này nhẹ hơn một chút.',
          'Thử gập nhẹ ngón cái rồi duỗi ra mềm mại, để đảm bảo ngón cái không bị khoá.',
        ],
      },
      {
        type: 'tip',
        title: 'Thử bằng gương',
        text: 'Nhìn bàn tay trong gương, đối chiếu với sơ đồ. Nếu ngón nào thẳng đơ, chỉ cần để nó cong lại là đủ.',
      },
      {
        type: 'tool',
        tool: 'mirror',
        preset: { guide: 'free' },
        caption:
          'Đưa bàn tay cầm vĩ lại gần camera và so với sơ đồ: ngón cái và ngón út có cong không? Quay vài giây rồi xem lại từng ngón bên cạnh checklist.',
      },
    ],
    selfCheck: [
      { id: 'thumb-curved', text: 'Ngón cái tôi cong, đầu ngón tì vào chỗ tiếp giáp giữa gốc vĩ và thân vĩ.' },
      { id: 'middle-ring-wrap', text: 'Ngón giữa và áp út ôm thân vĩ, đối diện với ngón cái.' },
      { id: 'index-middle-joint', text: 'Ngón trỏ tựa ở đốt giữa và hơi nghiêng.' },
      { id: 'pinky-curved-on-top', text: 'Ngón út cong và đứng trên đỉnh thân vĩ.' },
      { id: 'no-fist', text: 'Tôi không nắm chặt như nắm búa, bàn tay vẫn mềm.' },
      { id: 'hair-clear', text: 'Không ngón nào chạm vào lông vĩ.' },
    ],
    practice: {
      text: 'Cầm bút chì rồi cầm vĩ đúng thế, giữ vài giây, thả ra, lắc tay, lặp lại. Làm năm lượt và luôn so lại với sơ đồ.',
      minutes: 7,
    },
    passCriteria: [
      'Tôi cầm vĩ đúng thế, thả lỏng, với ngón cái và ngón út cong, mà không phải nghĩ nhiều từng ngón.',
    ],
  },
  {
    id: '2.2',
    stage: 2,
    title: 'Tiếng kéo đầu tiên',
    minutes: 20,
    goals: [
      'Đặt vĩ đúng chỗ trên dây và kéo xuống (down-bow), đẩy lên (up-bow) thành tiếng.',
      'Hiểu ba biến số tạo tiếng: tốc độ vĩ, sức nặng tay và điểm tiếp xúc.',
      'Nhận ra tiếng rít và tiếng thều thào, biết sửa.',
    ],
    quickSteps: [
      'Đặt đàn lên vai như Bài 1.2.',
      'Cầm vĩ đúng thế như Bài 2.1.',
      'Đặt lông vĩ lên dây A (hoặc D), khoảng nửa giữa của vĩ.',
      'Điểm tiếp xúc nằm giữa ngựa đàn và cuối mặt phím.',
      'Để lông vĩ nằm phẳng bám vào dây rồi kéo từ từ.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Bây giờ mình cho vĩ chạm dây. Âm thanh đầu tiên có thể chưa đẹp, và điều đó hoàn toàn bình thường. Hôm nay bạn chỉ cần học cách nghe và điều chỉnh. Hãy tập chậm, thả lỏng, và để tai bạn dẫn đường.',
      },
      { type: 'heading', text: 'Đặt vĩ vào dây' },
      {
        type: 'steps',
        items: [
          'Đặt đàn lên vai như Bài 1.2.',
          'Cầm vĩ đúng thế như Bài 2.1.',
          'Chọn dây A (hoặc D). Đặt lông vĩ lên dây, ở khoảng nửa giữa của vĩ.',
          'Điểm tiếp xúc nằm trong khoảng giữa ngựa đàn và cuối mặt phím.',
          'Để lông vĩ nằm phẳng bám vào dây, rồi kéo từ từ.',
        ],
      },
      {
        type: 'diagram',
        id: 'bow-contact-point',
        caption:
          'Điểm tiếp xúc (contact point): vùng giữa ngựa đàn và cuối mặt phím. Lông vĩ chạm dây ở đây cho tiếng đàn đầy và rõ nhất. Gần ngựa đàn hơn thì tiếng sáng và cần nhiều sức nặng; gần mặt phím hơn thì tiếng mềm và thều.',
      },
      { type: 'heading', text: 'Kéo xuống và đẩy lên' },
      {
        type: 'p',
        text: 'Kéo vĩ về phía bên phải bạn, từ gốc vĩ đi ra gọi là kéo xuống (down-bow, ký hiệu ⊓). Đẩy vĩ ngược lại, từ đầu vĩ về phía gốc, gọi là đẩy lên (up-bow, ký hiệu V). Tạm thời cứ kéo một đoạn ngắn ở nửa giữa vĩ, rồi đổi chiều.',
      },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'A4' },
        caption:
          'Drone giữ nốt La (A) để tai bạn có điểm tựa khi kéo dây A buông. Bạn không cần chơi đúng cao độ nào, chỉ nghe xem tiếng vĩ có sạch và đều quanh nốt nền không.',
      },
      { type: 'heading', text: 'Ba biến số của âm thanh' },
      {
        type: 'list',
        items: [
          'Tốc độ vĩ: kéo nhanh hay chậm.',
          'Sức nặng tay: trọng lượng cánh tay thả lên dây qua ngón trỏ.',
          'Điểm tiếp xúc: chỗ lông vĩ chạm dây, gần ngựa đàn hay gần mặt phím.',
        ],
      },
      {
        type: 'p',
        text: 'Ba thứ này phụ thuộc lẫn nhau. Muốn tiếng đẹp thì ba biến số phải cân bằng. Khi tiếng chưa đẹp, hãy thử chỉnh từng biến số một, từng chút một.',
      },
      {
        type: 'warning',
        title: 'Tiếng rít, ken két',
        text: 'Tiếng rít thường là do ép quá mạnh hoặc kéo quá chậm. Hãy thả lỏng tay, bớt sức ép và kéo nhanh hơn một chút. Đừng gồng thêm cho hết tiếng rít.',
      },
      {
        type: 'warning',
        title: 'Tiếng thều thào',
        text: 'Tiếng nhỏ, mỏng, như hơi thở là do quá nhẹ hoặc kéo quá nhanh, hoặc vĩ thiếu nhựa thông. Hãy thêm một chút sức nặng của tay, kéo chậm hơn, và kiểm tra xem vĩ đã được xát nhựa thông chưa.',
      },
      {
        type: 'tip',
        title: 'Thả lỏng cổ tay, vai và tay phải',
        text: 'Nếu vai phải đang nhún lên hoặc ngón tay đang siết vĩ, tiếng sẽ căng. Dừng lại, thả vai, hít thở rồi kéo tiếp.',
      },
    ],
    selfCheck: [
      { id: 'contact-point-ok', text: 'Lông vĩ chạm dây ở khoảng giữa ngựa đàn và cuối mặt phím.' },
      { id: 'play-down-up', text: 'Tôi kéo xuống và đẩy lên được, mỗi chiều thành một tiếng liên tục.' },
      { id: 'name-three-variables', text: 'Tôi nói được ba biến số: tốc độ vĩ, sức nặng tay, điểm tiếp xúc.' },
      { id: 'diagnose-squeak', text: 'Khi nghe tiếng rít, tôi biết là ép quá hoặc kéo quá chậm.' },
      { id: 'diagnose-wispy', text: 'Khi nghe tiếng thều thào, tôi biết kiểm tra sức nặng, tốc độ và nhựa thông.' },
      { id: 'stay-relaxed', text: 'Vai, cổ tay và ngón tay phải của tôi vẫn thả lỏng khi kéo.' },
    ],
    practice: {
      text: 'Kéo xuống và đẩy lên trên dây A buông thật chậm, ở nửa giữa vĩ. Mỗi lần chỉ thay đổi một biến số (tốc độ, sức nặng hoặc điểm tiếp xúc) và nghe sự khác biệt. Nghỉ sau mỗi vài lượt.',
      minutes: 10,
    },
    passCriteria: [
      'Tôi kéo xuống và đẩy lên được tiếng liên tục, không rít, trên dây buông ở nửa giữa vĩ.',
      'Tôi biết sửa tiếng rít và tiếng thều thào bằng cách chỉnh ba biến số.',
    ],
  },
  {
    id: '2.3',
    stage: 2,
    title: 'Kéo vĩ thẳng',
    minutes: 20,
    goals: [
      'Giữ vĩ song song với ngựa đàn trong suốt đường kéo.',
      'Biết dùng khuỷu tay ở nửa trên của vĩ, cổ tay và vai ở gần gốc vĩ.',
      'Tự kiểm tra đường vĩ bằng gương.',
    ],
    quickSteps: [
      'Đặt máy sao cho camera thấy cả vĩ và ngựa đàn; mở Gương.',
      'Đặt vĩ lên dây A ở nửa giữa, kéo đường gióng cho trùng ngựa đàn.',
      'Kéo xuống thật chậm, mắt nhìn vĩ: vĩ phải song song với đường gióng.',
      'Đẩy lên chậm, vẫn kiểm tra đường vĩ.',
      'Nếu vĩ lệch, dừng lại, đưa vĩ về vị trí và thử lại từ từ.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Một âm thanh đẹp cần một đường vĩ thẳng. Nếu vĩ lệch ra, lông vĩ sẽ trượt về phía mặt phím hoặc phía ngựa đàn và tiếng đổi theo. Bài này tập cho tay phải đi một đường thẳng, nhẹ nhàng, không gồng.',
      },
      {
        type: 'warning',
        title: 'Vĩ cần song song với ngựa đàn',
        text: 'Cây vĩ nằm vuông góc với dây, song song với ngựa đàn. Nếu đầu vĩ chĩa về phía bạn hay chĩa ra xa, tiếng đàn sẽ kém và tay dễ mỏi.',
      },
      { type: 'heading', text: 'Cách tay đi theo vĩ' },
      {
        type: 'list',
        items: [
          'Ở nửa trên của vĩ (gần đầu vĩ), mở khuỷu tay phải để tay dài ra theo đường vĩ.',
          'Ở gần gốc vĩ, dùng cổ tay và vai để dẫn vĩ, tay co lại.',
          'Cánh tay đi đều đặn, mượt, không giật.',
        ],
      },
      {
        type: 'steps',
        title: 'Bài tập trước gương',
        items: [
          'Đặt điện thoại hoặc máy tính sao cho camera nhìn thấy cả vĩ và ngựa đàn (đứng nghiêng người hoặc đặt máy ở góc chéo). Mở gương bên dưới.',
          'Đặt vĩ lên dây A ở nửa giữa, rồi kéo đường gióng cho trùng với ngựa đàn trong hình.',
          'Khi kéo, vĩ phải luôn song song với đường gióng đó.',
          'Kéo xuống thật chậm, mắt nhìn vĩ. Vĩ có chạy lệch không?',
          'Đẩy lên chậm, vẫn kiểm tra đường vĩ.',
          'Nếu vĩ lệch, dừng lại, đưa vĩ về vị trí và thử lại, từ từ.',
        ],
      },
      {
        type: 'tool',
        tool: 'mirror',
        preset: { guide: 'bow' },
        caption:
          'Gương có đường gióng "Vĩ thẳng": đặt đường trùng với ngựa đàn rồi kéo chậm. Quay một đoạn ngắn và xem lại với tốc độ 0,5× bên cạnh checklist để thấy vĩ có lệch không.',
      },
      {
        type: 'tip',
        title: 'Nhìn bằng gương, nghe bằng tai',
        text: 'Gương cho bạn thấy đường vĩ, tai cho bạn biết đường vĩ có thẳng không: tiếng đều, không đổi màu là đường vĩ thẳng.',
      },
      {
        type: 'warning',
        title: 'Đừng gồng vai',
        text: 'Khi cố giữ vĩ thẳng, nhiều người nhún vai và siết ngón tay. Mỗi vài lượt hãy dừng lại, thả vai và ngón tay, rồi tiếp tục.',
      },
      {
        type: 'p',
        text: 'Hôm nay cứ chậm, và chấp nhận rằng đường vĩ sẽ còn lệch một lúc. Vĩ thẳng là một thói quen và cần được lặp lại nhiều ngày mới vững.',
      },
    ],
    selfCheck: [
      { id: 'parallel-bridge', text: 'Trong gương, vĩ song song với ngựa đàn.' },
      { id: 'elbow-opens-upper', text: 'Ở nửa trên vĩ, tôi mở khuỷu tay để tay dài ra.' },
      { id: 'wrist-shoulder-frog', text: 'Gần gốc vĩ, tôi dùng cổ tay và vai dẫn vĩ.' },
      { id: 'steady-tone', text: 'Tiếng đàn đều, không đổi màu giữa đường vĩ.' },
      { id: 'no-shoulder-shrug', text: 'Vai phải tôi không nhún lên khi kéo.' },
    ],
    practice: {
      text: 'Kéo xuống và đẩy lên chậm trên dây A buông trước gương, tập trung giữ vĩ song song với ngựa đàn. Nghỉ và thả lỏng giữa các lượt.',
      minutes: 10,
    },
    passCriteria: [
      'Tôi kéo được ít nhất vài đường vĩ liên tiếp trước gương mà vĩ vẫn song song với ngựa đàn và tiếng đều.',
    ],
  },
  {
    id: '2.4',
    stage: 2,
    title: 'Bốn dây, bốn mức khuỷu tay',
    minutes: 20,
    goals: [
      'Biết mỗi dây ứng với một độ cao khuỷu tay phải khác nhau.',
      'Chuyển dây êm, không giật.',
      'Kéo dây buông theo metronome 60 BPM với nốt tròn, nốt trắng, nốt đen.',
    ],
    quickSteps: [
      'Đặt vĩ lên dây A, thả lỏng: đây là mức giữa.',
      'Sang dây D: nâng nhẹ khuỷu tay để vĩ chạm dây D mà không chạm dây bên.',
      'Sang dây G: nâng khuỷu tay thêm một chút.',
      'Về dây A rồi sang dây E: hạ khuỷu tay xuống một chút.',
      'Chỉ cánh tay đổi mức; vai và cổ vẫn thả lỏng.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Bốn dây nằm trên một mặt cong, nên để vĩ chạm sạch từng dây, cánh tay phải bạn phải ở bốn độ cao khác nhau. Bài này giúp bạn nhận ra bốn mức đó và đổi qua lại cho mượt.',
      },
      {
        type: 'diagram',
        id: 'elbow-levels',
        caption:
          'Bốn mức khuỷu tay phải tương ứng với bốn dây. Dây càng trầm thì khuỷu tay càng nâng cao, dây càng cao thì khuỷu tay càng hạ thấp. Mỗi lần đổi dây chỉ là một thay đổi nhỏ, nhẹ nhàng của cánh tay.',
      },
      {
        type: 'steps',
        title: 'Tìm bốn mức',
        items: [
          'Đặt vĩ lên dây A, thả lỏng. Đây là mức giữa, cứ coi là điểm xuất phát.',
          'Chuyển sang dây D: nâng nhẹ khuỷu tay lên một chút, để vĩ chạm dây D mà không chạm dây kế bên.',
          'Chuyển sang dây G: nâng khuỷu tay thêm một chút.',
          'Quay lại dây A, rồi sang dây E: hạ khuỷu tay xuống một chút.',
          'Mỗi lần đổi, hãy cảm nhận chỉ cánh tay thay đổi, vai và cổ vẫn thả lỏng.',
        ],
      },
      {
        type: 'warning',
        title: 'Đừng giật',
        text: 'Đổi dây bằng một cú giật sẽ làm vĩ đập vào dây và tiếng bị ngắt. Hãy để khuỷu tay chuyển mượt, kết thúc nốt cũ rồi nhẹ nhàng sang nốt mới.',
      },
      {
        type: 'warning',
        title: 'Cẩn thận dây E',
        text: 'Dây E mảnh, vĩ ép quá mạnh sẽ làm tiếng chói và gắt. Giữ sức nặng nhẹ nhàng khi kéo dây E.',
      },
      { type: 'heading', text: 'Dây buông với metronome' },
      {
        type: 'tool',
        tool: 'metronome',
        preset: { bpm: 60 },
        caption:
          'Metronome ở 60 BPM. Mỗi tiếng tích là một phách. Ba mức độ dài nốt bên dưới dựa trên số phách này.',
      },
      {
        type: 'list',
        title: 'Ba cấp độ',
        items: [
          'Nốt tròn: một nốt kéo trong bốn phách, tức một đường vĩ dài.',
          'Nốt trắng: một nốt kéo trong hai phách.',
          'Nốt đen: một nốt kéo trong một phách.',
        ],
      },
      {
        type: 'steps',
        items: [
          'Bắt đầu bằng nốt tròn: kéo xuống trong bốn phách, đẩy lên trong bốn phách. Làm trên dây A.',
          'Khi thoải mái, chuyển sang dây D, G, E, mỗi dây vài lượt.',
          'Rồi nốt trắng (hai phách mỗi nốt) và sau đó nốt đen (một phách mỗi nốt), vẫn dây buông.',
          'Mỗi lần đổi dây, dừng một nhịp để tay có thời gian chuẩn bị.',
        ],
      },
      {
        type: 'tip',
        title: 'Hít thở theo nhịp',
        text: 'Hít vào lúc chuẩn bị, thở ra khi kéo. Hơi thở đều giúp cánh tay và vai thả lỏng.',
      },
    ],
    selfCheck: [
      { id: 'elbow-higher-lower', text: 'Khuỷu tay tôi nâng khi sang dây trầm và hạ khi sang dây cao.' },
      { id: 'clean-single-string', text: 'Vĩ chỉ chạm đúng một dây, không đụng dây bên cạnh.' },
      { id: 'smooth-change', text: 'Tôi chuyển dây êm, không giật.' },
      { id: 'whole-half-quarter', text: 'Tôi kéo được nốt tròn, nốt trắng và nốt đen ở 60 BPM trên dây buông.' },
      { id: 'tone-even-4-strings', text: 'Tiếng trên cả bốn dây đều và không rít.' },
    ],
    practice: {
      text: 'Với metronome 60 BPM, kéo mỗi dây buông bằng nốt tròn, rồi nốt trắng, rồi nốt đen, từ dây G lên dây E. Nghỉ ngắn giữa các dây.',
      minutes: 10,
    },
    passCriteria: [
      'Tôi kéo đúng từng dây buông, đổi dây êm, theo metronome 60 BPM bằng nốt tròn, trắng và đen.',
    ],
  },
  {
    id: '2.5',
    stage: 2,
    title: 'Nhịp và trường độ trên dây buông',
    minutes: 25,
    goals: [
      'Biết chia vĩ: cả vĩ cho nốt dài, nửa vĩ cho nốt ngắn.',
      'Kéo các mẫu tiết tấu cơ bản trên dây buông, đúng nhịp metronome.',
    ],
    quickSteps: [
      'Mẫu 1: bốn nốt đen mỗi nhịp, mỗi nốt một phách, nửa vĩ, xuống rồi lên xen kẽ.',
      'Mẫu 2: hai nốt trắng mỗi nhịp, mỗi nốt hai phách, dùng nhiều vĩ hơn.',
      'Mẫu 3: một nốt tròn mỗi nhịp, dùng cả vĩ, kéo chậm và đều.',
      'Mẫu 4: nốt trắng rồi hai nốt đen (hai phách, một phách, một phách).',
      'Nếu thoải mái, chuyển sang dây D, G, E.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Đây là bài cuối của Chặng 2. Bạn đã biết kéo từng dây, giờ mình học cách dùng vĩ có chủ đích: nốt dài dùng nhiều vĩ, nốt ngắn dùng ít vĩ. Đây là nền tảng cho mọi bài hát về sau.',
      },
      { type: 'heading', text: 'Chia vĩ' },
      {
        type: 'list',
        items: [
          'Cả vĩ cho nốt dài: đi từ gốc đến đầu vĩ để nốt kéo trọn nhiều phách.',
          'Nửa vĩ cho nốt ngắn: dùng một nửa chiều dài vĩ, cho các nốt ngắn hơn.',
          'Nốt càng dài thì kéo vĩ càng chậm, để vĩ đủ dài cho cả nốt; cùng một khoảng thời gian mà dùng nhiều vĩ hơn thì vĩ phải đi nhanh hơn.',
        ],
      },
      {
        type: 'warning',
        title: 'Đừng dồn vĩ',
        text: 'Nếu bạn dùng hết cả vĩ cho một nốt ngắn, nốt sẽ nghe vội và gắt. Ngược lại nếu dùng quá ít vĩ cho nốt dài, nốt sẽ yếu dần và đứt. Cứ nghe và điều chỉnh.',
      },
      { type: 'heading', text: 'Tiết tấu cơ bản' },
      {
        type: 'tool',
        tool: 'metronome',
        caption:
          'Bật metronome ở tốc độ chậm (khoảng 60 BPM) để bắt đầu, rồi tăng dần nếu bạn thấy thoải mái. Đếm to cùng tiếng tích: một, hai, ba, bốn.',
      },
      {
        type: 'steps',
        title: 'Các mẫu để tập (dây A buông)',
        items: [
          'Mẫu 1: bốn nốt đen mỗi nhịp. Mỗi nốt một phách, dùng nửa vĩ, kéo xuống rồi đẩy lên xen kẽ.',
          'Mẫu 2: hai nốt trắng mỗi nhịp. Mỗi nốt hai phách, dùng nhiều vĩ hơn.',
          'Mẫu 3: một nốt tròn mỗi nhịp. Dùng cả vĩ, kéo chậm và đều.',
          'Mẫu 4: nốt trắng rồi hai nốt đen. Hai phách, một phách, một phách.',
          'Nếu thoải mái, chuyển sang dây D, G, E.',
        ],
      },
      {
        type: 'tip',
        title: 'Đếm to',
        text: 'Đếm to số phách giúp bạn biết mình ở đâu trong nhịp. Nếu bị lạc, dừng lại, chờ nhịp mạnh kế tiếp rồi vào lại.',
      },
      {
        type: 'tip',
        title: 'Giữ thoải mái',
        text: 'Mỗi vài mẫu, hạ đàn xuống, thả vai, lắc tay. Buổi tập ngắn mà thoải mái luôn tốt hơn buổi dài mà căng cứng.',
      },
      {
        type: 'p',
        text: 'Chúc mừng, bạn đã hoàn thành các nền tảng của Chặng 2. Khi mọi thứ ở đây ổn định, bạn sẽ sẵn sàng cho bước kế tiếp là đặt ngón tay trái lên dây.',
      },
    ],
    selfCheck: [
      { id: 'whole-bow-long', text: 'Tôi dùng cả vĩ cho nốt dài và tiếng đều từ đầu đến cuối.' },
      { id: 'half-bow-short', text: 'Tôi dùng khoảng nửa vĩ cho nốt ngắn.' },
      { id: 'count-aloud', text: 'Tôi đếm to và các nốt rơi đúng phách của metronome.' },
      { id: 'four-patterns', text: 'Tôi kéo được cả bốn mẫu tiết tấu trên dây A.' },
      { id: 'steady-tone-rhythm', text: 'Tiếng đàn vẫn đều, không rít, khi đổi mẫu.' },
      { id: 'relaxed-throughout', text: 'Vai và tay phải vẫn thả lỏng suốt buổi tập.' },
    ],
    practice: {
      text: 'Mỗi ngày chọn hai mẫu tiết tấu, kéo trên dây A với metronome 60 BPM, vài lượt mỗi mẫu. Hôm sau đổi sang hai mẫu khác hoặc dây khác. Đếm to và giữ vai thả lỏng.',
      minutes: 12,
    },
    passCriteria: [
      'Tôi kéo đúng nhịp ít nhất ba mẫu tiết tấu trên dây buông theo metronome, tiếng đều và không gồng.',
    ],
  },
]
