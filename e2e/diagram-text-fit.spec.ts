import { expect, test } from '@playwright/test'

/** Mọi dòng chữ trong các sơ đồ tay/tư thế phải nằm trọn trong viewBox (chữ tràn sẽ bị cắt ở mọi bề rộng màn hình). */
const LESSONS = ['0.1', '1.2', '1.4', '2.1', '2.2', '2.4', '3.1', '7.1']

for (const lang of ['vi', 'en'] as const) {
  test(`sơ đồ (${lang}): không dòng chữ nào tràn khỏi viewBox`, async ({ page }) => {
    await page.addInitScript((l) => {
      localStorage.setItem(
        'virtuosolo.progress',
        JSON.stringify({
          state: {
            version: 3,
            lessons: {},
            sessions: [],
            exercises: {},
            log: [],
            settings: { theme: 'light', a4: 440, tolGood: 10, tolNear: 25, lang: l, sessionMinutes: 15, exerciseFeedback: 'self', latencyOffsetMs: 0, startStage: null },
            unlockAll: true,
          },
          version: 3,
        }),
      )
    }, lang)
    for (const id of LESSONS) {
      await page.goto(`/hoc/${id}`)
      const svgs = page.locator('main svg[role=img]:has(desc)')
      await expect(svgs.first()).toBeVisible()
      const overflow = await svgs.evaluateAll((list) =>
        list.flatMap((svg) => {
          const s = svg as SVGSVGElement
          const vb = s.viewBox.baseVal
          return [...s.querySelectorAll('text')]
            .map((t) => ({ text: t.textContent ?? '', box: t.getBBox() }))
            .filter(({ box }) => box.x < vb.x - 1 || box.x + box.width > vb.x + vb.width + 1)
            .map(({ text, box }) => `${text} [${Math.round(box.x)}–${Math.round(box.x + box.width)}]`)
        }),
      )
      expect(overflow, `bài ${id}`).toEqual([])
    }
  })
}
