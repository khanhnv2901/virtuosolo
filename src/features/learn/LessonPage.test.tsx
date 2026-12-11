// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { Notice } from '../../design'
import { useProgress } from '../../store/progress'
import LessonPage from './LessonPage'

function open(id: string) {
  return render(
    <MemoryRouter initialEntries={[`/hoc/${id}`]}>
      <Routes>
        <Route path="/hoc/:lessonId" element={<LessonPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  useProgress.getState().resetAll()
  localStorage.removeItem('virtuosolo.quicksteps.collapsed')
})

describe('Notice tone good', () => {
  it('dùng dấu tick, không dùng tam giác cảnh báo', () => {
    const { container } = render(<Notice tone="good" title="Xong" />)
    expect(container.querySelector('svg')).not.toBeNull()
    expect(container.innerHTML).not.toContain('M12 4 3 19.500h18Z')
  })
})

describe('điều hướng giữa các bài', () => {
  it('bài đầu: không có "Bài trước"; "Bài tiếp theo" ẩn khi bài sau chưa mở', () => {
    open('0.1')
    expect(screen.queryByRole('link', { name: /Bài trước/ })).toBeNull()
    expect(screen.queryByRole('link', { name: /Bài tiếp theo/ })).toBeNull()
  })
  it('bài đã hoàn thành: hiện "Bài tiếp theo" một lần', () => {
    useProgress.getState().completeLesson('0.1')
    open('0.1')
    expect(screen.getAllByRole('link', { name: /Bài tiếp theo/ })).toHaveLength(1)
  })
  it('mở khoá tất cả: bài giữa có cả trước và sau', () => {
    useProgress.getState().setUnlockAll(true)
    open('1.2')
    expect(screen.getByRole('link', { name: /Bài trước/ })).toHaveAttribute('href', '/hoc/1.1')
    expect(screen.getByRole('link', { name: /Bài tiếp theo/ })).toHaveAttribute('href', '/hoc/1.3')
  })
  it('bài khoá: một tiêu đề khoá, nút "Học bài trước", "Cài đặt" là liên kết', () => {
    open('0.2')
    expect(screen.getAllByText('Bài này chưa mở')).toHaveLength(1)
    expect(screen.getByRole('link', { name: /Học bài trước: 0\.1/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cài đặt' })).toHaveAttribute('href', '/cai-dat')
  })
})

describe('Các bước nhanh (SPEC §14.4)', () => {
  it('bài cầm đàn có hộp với danh sách có thứ tự; bài không có thì không hiện', () => {
    useProgress.getState().setUnlockAll(true)
    const { unmount } = open('1.2')
    const box = screen.getByTestId('quick-steps')
    expect(within(box).getByRole('heading', { name: 'Các bước nhanh' })).toBeInTheDocument()
    expect(box.querySelectorAll('ol > li').length).toBeGreaterThanOrEqual(3)
    unmount()
    open('0.1')
    expect(screen.queryByTestId('quick-steps')).toBeNull()
    expect(screen.queryByTestId('quick-steps-fab')).toBeNull()
  })
  it('thu gọn/mở được và nhớ lựa chọn', () => {
    useProgress.getState().setUnlockAll(true)
    const { unmount } = open('1.2')
    const toggle = screen.getByTestId('quick-steps-toggle')
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(localStorage.getItem('virtuosolo.quicksteps.collapsed')).toBe('1')
    unmount()
    open('1.2')
    expect(screen.getByTestId('quick-steps-toggle')).toHaveAttribute('aria-expanded', 'false')
  })
  it('nút nổi mở tờ dưới (hộp thoại có tiêu đề), Esc hoặc Đóng thì đóng và trả tiêu điểm', () => {
    useProgress.getState().setUnlockAll(true)
    open('1.2')
    const fab = screen.getByTestId('quick-steps-fab')
    fireEvent.click(fab)
    const dialog = screen.getByRole('dialog', { name: 'Các bước nhanh' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(within(dialog).getAllByRole('listitem').length).toBeGreaterThanOrEqual(3)
    expect(within(dialog).getByRole('button', { name: 'Đóng' })).toHaveFocus()
    expect(document.body.style.overflow).toBe('hidden')
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.body.style.overflow).toBe('')
    expect(fab).toHaveFocus()
    fireEvent.click(fab)
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Đóng' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
