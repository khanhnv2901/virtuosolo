// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { localDateKey, useProgress } from '../../store/progress'
import { useTodaySession } from '../../store/todaySession'
import { TodaySession } from './TodaySession'

function setup() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<TodaySession />} />
        <Route path="*" element={<p>đã mở bước</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  useProgress.getState().resetAll()
  useTodaySession.getState().reset()
})

describe('TodaySession', () => {
  it('chưa bắt đầu: hiện xem trước các bước và nút bắt đầu', () => {
    setup()
    expect(screen.getByRole('heading', { name: 'Buổi tập hôm nay' })).toBeInTheDocument()
    expect(screen.queryByText('Lên dây')).not.toBeInTheDocument() // chưa học 0.3
    expect(screen.getByText(/0\.1 · Các bộ phận của đàn và vĩ/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Bắt đầu buổi tập' })).toBeInTheDocument()
    expect(useTodaySession.getState().plan).toBeNull()
  })

  it('bắt đầu → lưu kế hoạch của hôm nay và mở bước đầu', async () => {
    const user = userEvent.setup()
    setup()
    await user.click(screen.getByRole('button', { name: 'Bắt đầu buổi tập' }))
    expect(screen.getByText('đã mở bước')).toBeInTheDocument()
    const st = useTodaySession.getState()
    expect(st.date).toBe(localDateKey(new Date()))
    expect(st.plan?.steps.length).toBeGreaterThan(0)
  })

  it('bỏ qua bước, kết thúc sớm, ghi một mục nhật ký với cảm nhận và ghi chú', async () => {
    const user = userEvent.setup()
    const plan = (await import('../../store/session')).buildSession({ lessons: Object.fromEntries(['0.1', '0.2', '0.3'].map((id) => [id, { checks: [], completedAt: 'x' }])), exercises: {} }, new Date(), 15)
    useTodaySession.getState().start(plan, 0)
    useTodaySession.getState().completeStep(plan.steps[0]?.id ?? '')
    setup()
    for (const b of screen.getAllByRole('button', { name: 'Bỏ qua' })) await user.click(b)
    expect(screen.getAllByText(/Đã bỏ qua/).length).toBeGreaterThan(1)
    // đã giải quyết hết các bước → nút kết thúc chính
    await user.click(screen.getByRole('button', { name: 'Kết thúc buổi tập' }))
    await user.click(screen.getByRole('radio', { name: 'Dễ' }))
    await user.type(screen.getByLabelText('Ghi chú (tuỳ chọn)'), 'ổn')
    await user.click(screen.getByRole('button', { name: 'Lưu vào nhật ký' }))
    const log = useProgress.getState().log
    expect(log).toHaveLength(1)
    expect(log[0]).toMatchObject({ date: localDateKey(new Date()), feel: 3, note: 'ổn' })
    expect(log[0]?.items).toEqual([{ kind: 'tool', ref: 'tuner' }])
    expect(within(screen.getByTestId('today-finished')).getByText('Đã ghi vào nhật ký. Hẹn bạn buổi sau.')).toBeInTheDocument()
    expect(useTodaySession.getState().finished).toBe(true)
  })

  it('kết thúc sớm không cần xong hết các bước (không trách)', async () => {
    const user = userEvent.setup()
    setup()
    await user.click(screen.getByRole('button', { name: 'Bắt đầu buổi tập' }))
    // quay lại màn Hôm nay
    useTodaySession.setState({ finished: false })
    const again = render(
      <MemoryRouter>
        <TodaySession />
      </MemoryRouter>,
    )
    await user.click(within(again.container).getByRole('button', { name: 'Kết thúc sớm, không sao cả' }))
    await user.click(within(again.container).getByRole('button', { name: 'Lưu vào nhật ký' }))
    expect(useProgress.getState().log).toHaveLength(1)
    expect(useProgress.getState().log[0]?.items).toEqual([])
    expect(useProgress.getState().log[0]?.feel).toBeUndefined()
  })

  it('buổi tập của ngày hôm trước bị bỏ qua', () => {
    const plan = { date: '2020-01-01', minutes: 15, phase: 'foundation' as const, steps: [] }
    useTodaySession.getState().start(plan, 0)
    setup()
    expect(screen.getByRole('button', { name: 'Bắt đầu buổi tập' })).toBeInTheDocument()
  })
})
