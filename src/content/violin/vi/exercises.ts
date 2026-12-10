/** Tên và nguồn gốc bài tập bằng tiếng Việt. Nốt nhạc dùng chung mọi ngôn ngữ (SPEC §10.3). */
export interface ExerciseText {
  title: string
  origin?: string
}

export const exerciseTextVi: Record<string, ExerciseText> = {
  'open-a-quarters': { title: "Dây La buông, nốt đen" },
  'open-strings-up-down': { title: "Bốn dây buông, đi lên rồi đi xuống" },
  'a-string-a-b': { title: "Dây La: La – Si luân phiên" },
  'a-string-0123': { title: "Dây La: 0 – 1 – 2 – 3 – 2 – 1 – 0" },
  'e-string-0123': { title: "Dây Mi: 0 – 1 – 2 – 3 – 2 – 1 – 0" },
  'g-string-0123': { title: "Dây Sol: 0 – 1 – 2 – 3 – 2 – 1 – 0" },
  'd-string-0123': { title: "Dây Rê: 0 – 1 – 2 – 3 – 2 – 1 – 0" },
  'scale-a-major-1oct': { title: "Âm giai La trưởng, một quãng tám" },
  'scale-d-major-1oct': { title: "Âm giai Rê trưởng, một quãng tám" },
  'song-twinkle-a': { title: "Ah! vous dirai-je, maman (La trưởng)", origin: "Dân gian Pháp, thế kỷ 18 — ở nước ngoài thường hát với lời \"Twinkle, Twinkle, Little Star\"" },
  'song-hot-cross-buns-a': { title: "Hot Cross Buns (La trưởng)", origin: "Dân gian Anh, tiếng rao bánh có từ thế kỷ 18" },
  'song-au-clair-a': { title: "Au clair de la lune — đoạn đầu (La trưởng)", origin: "Dân gian Pháp, thế kỷ 18" },
  'song-frere-jacques-d': { title: "Frère Jacques (Rê trưởng)", origin: "Dân gian Pháp, thế kỷ 18" },
  'song-mary-d': { title: "Mary Had a Little Lamb (Rê trưởng)", origin: "Thập niên 1830 (lời của Sarah Josepha Hale, Mỹ)" },
  'a-low2-contrast': { title: "Si – Đô♯ – Si – Đô (đối chiếu ngón 2 cao và thấp)" },
  'scale-g-major-2oct': { title: "Âm giai Sol trưởng, hai quãng tám" },
  'slur-a-major': { title: "Luyến hai nốt rồi bốn nốt (La trưởng)" },
  'finger4-vs-open': { title: "Ngón 4 so với dây buông bên cạnh (Rê trưởng)" },
  'song-ode-g': { title: "Ode an die Freude — chủ đề (Sol trưởng)", origin: "Beethoven, Giao hưởng số 9, 1824" },
  'scale-c-major-1oct': { title: 'Âm giai Đô trưởng, một quãng tám' },
  'scale-a-major-1oct-quarters': { title: 'Âm giai La trưởng, một quãng tám — nốt đen' },
  'scale-d-major-1oct-quarters': { title: 'Âm giai Rê trưởng, một quãng tám — nốt đen' },
  'arp-a-major': { title: 'Hợp âm rải La trưởng (một quãng tám)' },
  'arp-d-major': { title: 'Hợp âm rải Rê trưởng (một quãng tám)' },
  'arp-g-major-2oct': { title: 'Hợp âm rải Sol trưởng (hai quãng tám)' },
  'arp-c-major': { title: 'Hợp âm rải Đô trưởng (một quãng tám)' },
  'pos3-a-string': { title: 'Dây La ở thế 3: Rê – Mi – Fa♯ – Sol' },
  'pos3-d-string': { title: 'Dây Rê ở thế 3: Sol – La – Si – Đô' },
  'shift-1-a': { title: 'Đổi thế trên ngón 1 (dây La): Si ↔ Rê' },
  'shift-2-a': { title: 'Đổi thế trên ngón 2 (dây La): Đô♯ ↔ Mi' },
  'scale-g-major-pos3': { title: 'Âm giai Sol trưởng ở thế 3, một quãng tám' },
  'song-ode-g-pos3': { title: 'Ode an die Freude — chủ đề (Sol trưởng, thế 3)', origin: 'Beethoven, Giao hưởng số 9, 1824' },
}
