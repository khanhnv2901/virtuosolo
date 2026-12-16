import { exerciseData } from '../src/content/violin/exercises'
import { lessonIds } from '../src/content/violin/lessonIds'
import { PUBLIC_ROUTE_SAMPLES } from '../src/app/publicRoutes'
import { expect, test } from './fixtures'
import { seedProgress } from './support'

// Hợp đồng công khai (SPEC §16.1.2): mọi route đóng băng mở được, không rơi vào trang 404; deep link từng chặng.
const NOT_FOUND = /Không tìm thấy trang này|Page not found|Không có bài học này|Lesson not found|Không có bài tập này|Exercise not found/

test.describe('route đóng băng và deep link (SPEC §16.1)', () => {
  test('mọi route công khai mở được và không phải 404', async ({ page }) => {
    await seedProgress(page, { unlockAll: true })
    for (const path of Object.values(PUBLIC_ROUTE_SAMPLES)) {
      await page.goto(path)
      const h1 = page.locator('main h1').first()
      await expect(h1, path).toBeVisible()
      await expect(h1, path).not.toHaveText(NOT_FOUND)
    }
  })

  for (let stage = 0; stage <= 7; stage++) {
    const lesson = lessonIds.find((id) => id.startsWith(`${stage}.`))
    const exercise = exerciseData.find((e) => e.stage === stage)
    test(`Chặng ${stage}: deep link tới bài học${exercise ? ' và bài tập' : ''}`, async ({ page }) => {
      await seedProgress(page, { unlockAll: true })
      await page.goto(`/hoc/${lesson}`)
      await expect(page.locator('main h1').first()).toBeVisible()
      await expect(page.locator('main h1').first()).not.toHaveText(NOT_FOUND)
      if (exercise) {
        await page.goto(`/luyen-tap/${exercise.id}`)
        await expect(page.locator('main h1').first()).toBeVisible()
        await expect(page.locator('main h1').first()).not.toHaveText(NOT_FOUND)
      }
    })
  }
})
