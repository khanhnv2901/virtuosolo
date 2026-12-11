import type { Lesson } from '../types'

export const stage0Lessons: Lesson[] = [
  {
    id: '0.1',
    stage: 0,
    title: 'Các bộ phận của đàn và vĩ',
    minutes: 10,
    goals: [
      'Gọi đúng tên các bộ phận chính của cây đàn và cây vĩ.',
      'Biết bốn dây từ trầm đến cao: G–D–A–E (Sol–Rê–La–Mi).',
      'Biết bộ phận nào cần giữ sạch, bộ phận nào tuyệt đối không chạm vào.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Chào bạn. Trước khi đặt tay lên đàn, mình làm quen với cây đàn như làm quen với một người bạn mới: biết tên từng phần để sau này khi mình nói “chỉnh chốt chỉnh tinh” hay “đặt vĩ gần ngựa đàn”, bạn biết ngay là nói chỗ nào. Bài này không cần chơi gì cả, bạn chỉ cần nhìn và chạm nhẹ.',
      },
      { type: 'heading', text: 'Cây đàn violin' },
      {
        type: 'diagram',
        id: 'violin-parts',
        caption:
          'Các bộ phận của đàn: cuộn xoắn (scroll), trục lên dây (peg), cần đàn (neck), mặt phím (fingerboard), ngựa đàn (bridge), lỗ f (f-hole), chốt chỉnh tinh (fine tuner) và đệm cằm (chinrest). Bạn hãy đối chiếu từng tên với cây đàn thật của mình.',
      },
      {
        type: 'list',
        title: 'Đi từ trên xuống dưới',
        items: [
          'Cuộn xoắn (scroll): phần cuộn tròn ở đầu đàn, đẹp nhất cây đàn.',
          'Trục lên dây (peg): bốn chiếc trục gỗ ở đầu đàn, dùng để lên dây khi lệch nhiều.',
          'Cần đàn (neck) là phần gỗ dài nối thân đàn với hộp trục; mặt phím (fingerboard) là thanh gỗ đen dán phía trên cần đàn, nơi sau này ngón tay trái sẽ bấm. Violin không có phím chắn như guitar.',
          'Ngựa đàn (bridge): miếng gỗ mỏng nâng dây lên và truyền rung động xuống thân đàn.',
          'Lỗ f (f-hole): hai khe hình chữ f hai bên ngựa đàn, giúp tiếng đàn thoát ra.',
          'Chốt chỉnh tinh (fine tuner): bốn ốc nhỏ ở đuôi đàn, mỗi ốc chỉnh một dây từng chút một.',
          'Đệm cằm (chinrest): miếng đệm ở bên trái đuôi đàn, nơi hàm của bạn sẽ tựa vào.',
        ],
      },
      { type: 'heading', text: 'Bốn dây' },
      {
        type: 'p',
        text: 'Violin có bốn dây. Từ trầm đến cao là G, D, A, E, đọc theo tên Việt là Sol, Rê, La, Mi. Dây G dày nhất, trầm nhất; dây E mảnh nhất, cao nhất. Bạn sẽ nghe và gọi tên bốn dây này suốt chặng đường sau, nên hãy đọc thuộc ngay từ bây giờ.',
      },
      { type: 'heading', text: 'Cây vĩ' },
      {
        type: 'diagram',
        id: 'bow-parts',
        caption:
          'Các bộ phận của vĩ (bow): gốc vĩ (frog), ốc vĩ (screw), lông vĩ (hair) và đầu vĩ (tip). Thân vĩ (stick) là thanh gỗ cong nối các phần này lại.',
      },
      {
        type: 'list',
        items: [
          'Gốc vĩ (frog): khối gỗ đen ở đầu bạn cầm. Nơi tay phải sẽ đặt ngón.',
          'Ốc vĩ (screw): núm xoay ở cuối gốc vĩ, dùng để căng và nới lông vĩ.',
          'Lông vĩ (hair): dải lông trắng chạy dọc thân vĩ, thứ thực sự chạm dây để tạo tiếng.',
          'Đầu vĩ (tip): mũi nhọn ở đầu kia của cây vĩ.',
        ],
      },
      {
        type: 'warning',
        title: 'Không chạm vào lông vĩ',
        text: 'Mỡ trên da tay làm lông vĩ trơn và kéo không ra tiếng. Từ hôm nay, hãy tập thói quen cầm vĩ ở thân gỗ hoặc gốc vĩ, đừng bao giờ sờ vào lông. Chạm một lần chưa hỏng, nhưng thành thói quen thì cây vĩ sẽ mau xuống tiếng.',
      },
      {
        type: 'tip',
        title: 'Thao tác nhẹ nhàng',
        text: 'Khi cầm đàn để ngắm, hãy giữ nhẹ ở cần đàn hoặc thân đàn bằng cả hai tay. Đàn rất mỏng và dễ trầy, không cần siết chặt.',
      },
    ],
    selfCheck: [
      { id: 'name-violin-parts', text: 'Tôi chỉ đúng được cuộn xoắn, trục lên dây, cần đàn, mặt phím, ngựa đàn, lỗ f, chốt chỉnh tinh và đệm cằm trên cây đàn của mình.' },
      { id: 'name-bow-parts', text: 'Tôi chỉ đúng được gốc vĩ, ốc vĩ, lông vĩ và đầu vĩ.' },
      { id: 'say-strings', text: 'Tôi nói được bốn dây từ trầm đến cao là G–D–A–E (Sol–Rê–La–Mi) mà không cần nhìn.' },
      { id: 'no-touch-hair', text: 'Tôi nhớ lý do không chạm vào lông vĩ.' },
    ],
    practice: {
      text: 'Cầm đàn và vĩ lên, chỉ và đọc to tên từng bộ phận, rồi đọc bốn dây từ trầm đến cao. Lặp lại hai lượt, nghỉ nếu thấy tay mỏi.',
      minutes: 5,
    },
    passCriteria: [
      'Tôi gọi đúng tên các bộ phận chính của đàn và vĩ.',
      'Tôi nhớ thứ tự bốn dây G–D–A–E từ trầm đến cao.',
    ],
  },
  {
    id: '0.2',
    stage: 0,
    title: 'Chuẩn bị trước khi tập',
    minutes: 15,
    goals: [
      'Lắp đệm vai đúng cách.',
      'Căng vĩ vừa đủ và biết cách nới vĩ sau khi tập.',
      'Xát nhựa thông đúng lượng và lau đàn sau buổi tập.',
    ],
    quickSteps: [
      'Úp đàn lên khăn mềm, gắn hai chân đệm vai vào mép dưới thân đàn.',
      'Cầm vĩ ở thân gỗ, lông hướng lên; xoay ốc vĩ từng chút cho lông căng dần.',
      'Dừng khi khe giữa lông và thân vĩ bằng một cây bút chì; thân vĩ vẫn cong nhẹ.',
      'Đặt lông vĩ lên nhựa thông, xát đều từ gốc đến đầu vĩ, không chỉ một chỗ.',
      'Xong buổi tập: nới ốc vĩ, lau bụi nhựa thông, cất đàn vào hộp.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Một buổi tập tốt bắt đầu từ việc chuẩn bị đúng, và kết thúc bằng việc cất đàn đúng. Những việc này chỉ mất vài phút, nhưng giúp bạn tập thoải mái hơn và giữ cho đàn, vĩ bền lâu.',
      },
      { type: 'heading', text: 'Lắp đệm vai' },
      {
        type: 'p',
        text: 'Đệm vai (shoulder rest) là miếng đệm gắn vào mặt lưng đàn, giúp đàn nằm vững trên vai mà bạn không phải kẹp cổ. Bạn sẽ dùng nó ở Bài 1.2.',
      },
      {
        type: 'steps',
        items: [
          'Úp mặt đàn xuống một mặt phẳng mềm, ví dụ chiếc khăn gấp, lưng đàn hướng lên.',
          'Gắn hai chân của đệm vai vào hai mép dưới của thân đàn, một bên gần đuôi đàn và một bên phía cần đàn.',
          'Đảm bảo chân đệm bám vào mép đàn chắc chắn, không lỏng lẻo.',
          'Lật đàn lại và kiểm tra nhẹ: đệm không xê dịch, không đè vào chốt chỉnh tinh.',
        ],
      },
      {
        type: 'tip',
        text: 'Mỗi kiểu đệm vai có cách gắn hơi khác nhau. Nếu hình dạng của đệm khác với mô tả, hãy làm theo hướng dẫn kèm theo hoặc nhờ cửa hàng nhạc cụ chỉ trong lần đầu.',
      },
      { type: 'heading', text: 'Căng vĩ' },
      {
        type: 'p',
        text: 'Khi mới mua, lông vĩ được nới lỏng. Bạn xoay ốc vĩ để căng lông trước khi kéo.',
      },
      {
        type: 'steps',
        items: [
          'Cầm vĩ ở thân gỗ, lông hướng lên trên (đừng chạm vào lông).',
          'Xoay ốc vĩ từng chút một để lông vĩ căng dần.',
          'Dừng lại khi khe hở giữa lông vĩ và thân vĩ, ở giữa vĩ, khoảng bằng một cây bút chì.',
          'Nhìn thân vĩ: nó vẫn phải cong nhẹ vào phía lông vĩ, không được thẳng ra.',
        ],
      },
      {
        type: 'warning',
        title: 'Đừng căng quá',
        text: 'Căng quá làm thân vĩ bị kéo thẳng, vĩ mất độ nảy và có thể hỏng. Nếu thân vĩ không còn cong vào trong, hãy nới bớt.',
      },
      { type: 'heading', text: 'Xát nhựa thông' },
      {
        type: 'p',
        text: 'Nhựa thông (rosin) làm lông vĩ có độ bám để kéo ra tiếng. Vĩ mới cần xát khá nhiều lượt ở lần đầu, sau đó mỗi buổi chỉ cần vài lượt nhẹ.',
      },
      {
        type: 'steps',
        items: [
          'Cầm khối nhựa thông ở một tay, vĩ ở tay còn lại.',
          'Đặt lông vĩ lên nhựa thông, kéo từ gốc vĩ đến đầu vĩ và ngược lại.',
          'Xát đều dọc toàn bộ chiều dài lông vĩ, không chỉ một chỗ.',
          'Vĩ mới thì xát vài chục lượt đầu tiên; sau đó mỗi buổi chỉ vài lượt.',
        ],
      },
      { type: 'heading', text: 'Sau buổi tập' },
      {
        type: 'steps',
        title: 'Thói quen cất đàn',
        items: [
          'Nới ốc vĩ cho lông vĩ lỏng ra. Đừng để vĩ căng khi không dùng.',
          'Dùng khăn mềm khô lau bụi nhựa thông trên dây và mặt đàn.',
          'Cất đàn và vĩ vào hộp đàn.',
        ],
      },
      {
        type: 'warning',
        title: 'Nới vĩ mỗi khi tập xong',
        text: 'Để vĩ căng cả ngày dài sẽ làm thân vĩ chịu lực liên tục và dần mất độ cong. Hãy tập thói quen nới vĩ trước khi cất.',
      },
    ],
    selfCheck: [
      { id: 'shoulder-rest-secure', text: 'Đệm vai bám chắc vào đàn, không xê dịch khi tôi lắc nhẹ.' },
      { id: 'bow-gap-pencil', text: 'Khe hở giữa lông vĩ và thân vĩ ở giữa vĩ khoảng bằng một cây bút chì.' },
      { id: 'bow-stick-curved', text: 'Thân vĩ vẫn cong nhẹ vào phía lông, chưa bị kéo thẳng.' },
      { id: 'rosin-applied', text: 'Tôi đã xát nhựa thông đều từ gốc đến đầu vĩ.' },
      { id: 'loosen-after', text: 'Tôi nhớ phải nới ốc vĩ và lau bụi nhựa thông sau mỗi buổi tập.' },
      { id: 'hair-untouched', text: 'Trong cả buổi, tôi không chạm tay vào lông vĩ.' },
    ],
    practice: {
      text: 'Lắp đệm vai, căng vĩ, xát nhựa thông, rồi làm ngược lại: nới vĩ, lau đàn, cất đàn. Làm trọn một vòng, từ từ, như một nghi thức.',
      minutes: 10,
    },
    passCriteria: [
      'Tôi tự lắp đệm vai và căng vĩ đúng mức mà không cần xem lại hướng dẫn.',
      'Tôi nới vĩ và lau đàn mỗi khi tập xong.',
    ],
  },
  {
    id: '0.3',
    stage: 0,
    title: 'Lên dây an toàn',
    minutes: 20,
    goals: [
      'Lên dây từng dây theo đúng thứ tự A, D, G, E bằng tuner.',
      'Biết khi nào dùng chốt chỉnh tinh, khi nào mới dùng trục lên dây.',
      'Biết các quy tắc an toàn khi lên dây, đặc biệt với dây E.',
    ],
    quickSteps: [
      'Gảy dây buông (kéo nhẹ rồi thả) hoặc nghe nốt mẫu của tuner.',
      'Xem tuner: thấp thì vặn lên; cao thì hạ xuống rồi vặn lên lại từ dưới.',
      'Vặn chốt chỉnh tinh một chút, gảy lại, xem lại cho đến khi kim ở giữa.',
      'Lệch nhiều mới dùng trục: vặn rất nhẹ, ấn trục vào (dây Mi: chỉ dùng chốt chỉnh tinh).',
      'Theo thứ tự dây A, D, G, E; xong dây E thì kiểm tra lại dây A.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Đàn lệch dây sẽ dạy tai bạn những điều sai. Vì vậy lên dây là kỹ năng đầu tiên cần biết, và cũng là việc cần làm cẩn thận nhất. Dưới đây là cách làm an toàn cho cả bạn lẫn cây đàn.',
      },
      {
        type: 'warning',
        title: 'Giữ đàn xa mặt',
        text: 'Dây đàn, nhất là dây E rất mảnh, có thể đứt và bật lên khi lên dây. Khi vặn, hãy giữ đàn ở tầm ngực, hướng mặt đàn ra phía trước và để mặt bạn tránh xa. Không cúi sát vào đàn lúc lên dây.',
      },
      {
        type: 'warning',
        title: 'Luôn lên dây từ dưới lên',
        text: 'Chỉ vặn dây từ thấp lên cao: nếu dây đang cao hơn nốt cần, hãy hạ xuống thấp hơn một chút rồi vặn lên từ dưới. Cách này giữ dây ổn định và an toàn hơn.',
      },
      { type: 'heading', text: 'Dùng tuner' },
      {
        type: 'tool',
        tool: 'tuner',
        preset: { feedback: 'look' },
        caption:
          'Tuner của Virtuosolo ở chế độ nhìn. Gảy hoặc kéo một dây buông, kim sẽ chỉ nốt và độ lệch. Mũi tên và chữ cho biết cần vặn lên hay vặn xuống. Âm thanh từ micro chỉ được xử lý ngay trên máy của bạn, không gửi đi đâu.',
      },
      { type: 'tip', title: 'Cent là gì?', text: 'Cent là đơn vị đo độ lệch cao độ: 100 cent = nửa cung (khoảng cách giữa hai phím đàn piano liền nhau). Lệch dưới 10 cent khó nghe ra.' },
      { type: 'heading', text: 'Ba nguyên tắc' },
      {
        type: 'list',
        items: [
          'Ưu tiên chốt chỉnh tinh (fine tuner). Mỗi vòng xoay nhỏ chỉ đổi cao độ một chút, rất dễ kiểm soát.',
          'Chỉ dùng trục lên dây (peg) khi dây lệch nhiều so với nốt cần. Vặn từng chút một, và vừa vặn vừa ấn trục vào đầu đàn để trục không bị trượt ra.',
          'Thứ tự lên dây là A, rồi D, rồi G, rồi E.',
        ],
      },
      {
        type: 'steps',
        title: 'Các bước cho mỗi dây',
        items: [
          'Gảy dây buông bằng ngón tay (kéo nhẹ dây rồi thả) hoặc dùng nút phát âm mẫu của tuner để nghe nốt đích.',
          'Xem tuner: thấp quá thì cần vặn lên, cao quá thì cần vặn xuống rồi vặn lên lại từ dưới.',
          'Vặn chốt chỉnh tinh một chút, gảy lại, xem lại. Lặp lại cho đến khi kim ở giữa.',
          'Chỉ khi lệch quá nhiều mà chốt chỉnh tinh không đủ mới dùng trục, vặn rất nhẹ và ấn trục vào.',
          'Sang dây kế tiếp theo thứ tự A, D, G, E.',
        ],
      },
      {
        type: 'p',
        text: 'Dây A ở La, dây D ở Rê, dây G ở Sol và dây E ở Mi. Nếu bạn lên dây A trước rồi mới sang D, G, E, bạn sẽ thấy mỗi lần đổi dây thì các dây khác hơi lệch theo. Đó là bình thường, nên sau khi xong dây E hãy kiểm tra lại dây A một lần.',
      },
      {
        type: 'warning',
        title: 'Dây E rất mảnh',
        text: 'Dây E mỏng nhất nên dễ đứt nhất. Chỉ dùng chốt chỉnh tinh cho dây này, vặn thật chậm, và luôn giữ mặt xa khỏi đàn.',
      },
      { type: 'heading', text: 'Kiểm tra ngựa đàn' },
      {
        type: 'p',
        text: 'Khi dây căng lên, ngựa đàn có thể bị kéo nghiêng về phía cần đàn. Ngựa đàn phải đứng thẳng, vuông góc với mặt đàn. Nhìn đàn từ bên cạnh để kiểm tra.',
      },
      {
        type: 'warning',
        title: 'Ngựa đàn nghiêng thì đừng tự chỉnh mạnh',
        text: 'Nếu ngựa đàn nghiêng rõ ràng, đừng cố bẻ mạnh vì có thể làm hỏng đàn. Hãy mang đến người chơi có kinh nghiệm hoặc cửa hàng nhạc cụ để nắn lại.',
      },
      {
        type: 'tip',
        title: 'Thả lỏng',
        text: 'Khi lên dây, vai và tay bạn có thể căng vì sợ đứt dây. Hít thở chậm, thả vai xuống và vặn bằng những động tác thật nhỏ.',
      },
    ],
    selfCheck: [
      { id: 'order-adgE', text: 'Tôi lên dây theo thứ tự A, D, G, E.' },
      { id: 'fine-tuner-first', text: 'Tôi dùng chốt chỉnh tinh trước và chỉ dùng trục khi dây lệch nhiều.' },
      { id: 'push-peg-in', text: 'Khi vặn trục, tôi vừa vặn vừa ấn trục vào.' },
      { id: 'bottom-up', text: 'Tôi luôn lên dây từ dưới lên, không vặn dây xuống rồi để nguyên.' },
      { id: 'face-away', text: 'Tôi giữ mặt xa đàn khi lên dây, đặc biệt là dây E.' },
      { id: 'bridge-upright', text: 'Tôi đã nhìn đàn từ bên cạnh và ngựa đàn đứng thẳng.' },
    ],
    practice: {
      text: 'Cho đàn lệch nhẹ, rồi lên dây cả bốn dây theo thứ tự A, D, G, E bằng tuner. Cuối cùng kiểm tra lại dây A. Mỗi ngày trước khi tập, hãy lên dây như vậy.',
      minutes: 10,
    },
    passCriteria: [
      'Cả bốn dây đều hiện ở mức chuẩn trên tuner sau khi tôi lên dây.',
      'Tôi nhớ thứ tự A, D, G, E và các quy tắc an toàn.',
    ],
  },
]
