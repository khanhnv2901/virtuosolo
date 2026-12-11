/** Hàm thuần cho biểu đồ 14 ngày ở trang Tiến độ (SPEC §14.5.5). */

/** Tháng đầu của cửa sổ có ít hơn ngần này ngày thì bỏ nhãn của nó (tránh hai nhãn tháng sát nhau). */
export const MIN_FIRST_MONTH_DAYS = 3

/**
 * Chỉ số các ngày được ghi nhãn tháng: ngày đầu tiên của cửa sổ (trừ khi tháng đó chỉ có < 3 ngày trong cửa sổ) và mỗi ngày
 * mùng 1 của tháng mới.
 */
export function monthLabelIndexes(days: readonly Date[]): number[] {
  const first = days[0]
  if (!first) return []
  const firstMonthDays = days.filter((d) => d.getMonth() === first.getMonth() && d.getFullYear() === first.getFullYear()).length
  const out: number[] = []
  days.forEach((d, i) => {
    if (i === 0 ? firstMonthDays >= MIN_FIRST_MONTH_DAYS || firstMonthDays === days.length : d.getDate() === 1) out.push(i)
  })
  return out
}
