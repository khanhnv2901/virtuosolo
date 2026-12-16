/**
 * Danh sách ĐÓNG BĂNG các route công khai (SPEC §16.1.2). Từ 1.0 chỉ được thêm, không đổi tên hay bỏ.
 * Test `publicRoutes.test.ts` so với `App.tsx`; e2e mở từng đường dẫn ví dụ và kiểm không rơi vào trang 404.
 */
export const PUBLIC_ROUTES = [
  '/',
  '/hoc',
  '/hoc/:lessonId',
  '/cong-cu',
  '/cong-cu/len-day',
  '/cong-cu/metronome',
  '/cong-cu/drone',
  '/cong-cu/can-dan',
  '/cong-cu/guong',
  '/cong-cu/rung-ngon',
  '/luyen-tap',
  '/luyen-tap/:exerciseId',
  '/tien-do',
  '/cai-dat',
  '/gioi-thieu',
] as const

/** Đường dẫn cụ thể (điền tham số) cho mỗi route, để mở thử. */
export const PUBLIC_ROUTE_SAMPLES: Record<(typeof PUBLIC_ROUTES)[number], string> = {
  '/': '/',
  '/hoc': '/hoc',
  '/hoc/:lessonId': '/hoc/0.1',
  '/cong-cu': '/cong-cu',
  '/cong-cu/len-day': '/cong-cu/len-day',
  '/cong-cu/metronome': '/cong-cu/metronome',
  '/cong-cu/drone': '/cong-cu/drone',
  '/cong-cu/can-dan': '/cong-cu/can-dan',
  '/cong-cu/guong': '/cong-cu/guong',
  '/cong-cu/rung-ngon': '/cong-cu/rung-ngon',
  '/luyen-tap': '/luyen-tap',
  '/luyen-tap/:exerciseId': '/luyen-tap/a-string-a-b',
  '/tien-do': '/tien-do',
  '/cai-dat': '/cai-dat',
  '/gioi-thieu': '/gioi-thieu',
}
