// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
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

beforeEach(() => useProgress.getState().resetAll())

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
