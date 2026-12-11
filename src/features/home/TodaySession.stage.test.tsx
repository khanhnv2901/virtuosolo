// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { useProgress } from '../../store/progress'
import { useTodaySession } from '../../store/todaySession'
import { TodaySession } from './TodaySession'

const setup = () =>
  render(
    <MemoryRouter>
      <TodaySession />
    </MemoryRouter>,
  )

beforeEach(() => {
  useProgress.getState().resetAll()
  useTodaySession.getState().reset()
})

describe('câu hỏi "Bạn đang ở chặng nào?" khi mở khoá hết (SPEC §10.7)', () => {
  it('câu hỏi có Chặng 7 (Rung ngón) nhưng không có chặng "sắp ra mắt" (8); chọn xong lưu startStage 7', async () => {
    const user = userEvent.setup()
    useProgress.getState().setUnlockAll(true)
    setup()
    expect(screen.queryByTestId('stage-choice-8')).not.toBeInTheDocument()
    expect(screen.getByTestId('stage-choice-6')).toBeInTheDocument()
    await user.click(screen.getByTestId('stage-choice-7'))
    expect(useProgress.getState().settings.startStage).toBe(7)
  })
  it('không hỏi khi chưa bật mở khoá hết', () => {
    setup()
    expect(screen.queryByTestId('stage-question')).not.toBeInTheDocument()
    expect(screen.getByTestId('today-session')).toBeInTheDocument()
  })
  it('bật mở khoá hết mà chưa hoàn thành bài nào → hỏi chặng; chọn xong thì dựng buổi tập theo chặng và lưu trong cài đặt', async () => {
    const user = userEvent.setup()
    useProgress.getState().setUnlockAll(true)
    setup()
    expect(screen.getByRole('heading', { name: 'Bạn đang ở chặng nào?' })).toBeInTheDocument()
    await user.click(screen.getByTestId('stage-choice-4'))
    expect(useProgress.getState().settings.startStage).toBe(4)
    expect(screen.queryByTestId('stage-question')).not.toBeInTheDocument()
    expect(screen.getByText(/Buổi tập dựng theo Chặng 4/)).toBeInTheDocument()
    expect(screen.getByText(/Khởi động, kỹ thuật, rồi bài/)).toBeInTheDocument()
  })
  it('hỏi một lần: đã chọn rồi thì không hỏi lại, nhưng có nút đổi chặng', async () => {
    const user = userEvent.setup()
    useProgress.getState().setUnlockAll(true)
    useProgress.getState().updateSettings({ startStage: 2 })
    setup()
    expect(screen.queryByTestId('stage-question')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Đổi chặng' }))
    expect(screen.getByTestId('stage-question')).toBeInTheDocument()
  })
  it('đã hoàn thành một bài và đã chọn chặng thì không hỏi nữa', () => {
    useProgress.getState().setUnlockAll(true)
    useProgress.getState().updateSettings({ startStage: 0 })
    useProgress.getState().completeLesson('0.1')
    setup()
    expect(screen.queryByTestId('stage-question')).not.toBeInTheDocument()
  })
  it('"Đổi chặng" sau khi đã hoàn thành vài bài vẫn hỏi lại (không rơi về bài 0.1)', async () => {
    const user = userEvent.setup()
    useProgress.getState().setUnlockAll(true)
    useProgress.getState().updateSettings({ startStage: 4 })
    useProgress.getState().completeLesson('4.1')
    setup()
    expect(screen.queryByTestId('stage-question')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Đổi chặng' }))
    expect(screen.getByTestId('stage-question')).toBeInTheDocument()
    expect(screen.queryByText(/0.1 · /)).not.toBeInTheDocument()
  })
})

describe('phụ đề và nhãn khối ở giai đoạn nền tảng (SPEC §14.5.2)', () => {
  const done = (...ids: string[]) => ids.forEach((id) => useProgress.getState().completeLesson(id))
  it('chỉ một bước (bài đang học): phụ đề chỉ nói "bài đang học"; nhãn khối là "Bài học", không phải "Bài"', () => {
    setup()
    expect(screen.getByText('Buổi tập nền tảng: bài đang học.')).toBeInTheDocument()
    expect(screen.getByText('Bài học')).toBeInTheDocument()
    expect(screen.queryByText('Bài')).not.toBeInTheDocument()
    expect(screen.getByText(/phút trong buổi hôm nay/)).toBeInTheDocument()
  })
  it('có bài trước nhưng chưa học 0.3: bài đang học và ôn lại, không nhắc lên dây', () => {
    done('0.1')
    setup()
    expect(screen.getByText('Buổi tập nền tảng: bài đang học và ôn lại bài trước.')).toBeInTheDocument()
  })
  it('đủ ba bước: lên dây, bài đang học và ôn lại bài trước', () => {
    done('0.1', '0.2', '0.3', '1.1')
    setup()
    expect(screen.getByText('Buổi tập nền tảng: lên dây, bài đang học và ôn lại bài trước.')).toBeInTheDocument()
  })
})
