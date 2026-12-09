// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { Segmented } from './components'

function Demo() {
  const [v, setV] = useState('a')
  return (
    <Segmented
      label="Chọn"
      value={v}
      onChange={setV}
      options={[
        { value: 'a', label: 'A', hint: 'gợi ý A' },
        { value: 'b', label: 'B', hint: 'gợi ý B' },
        { value: 'c', label: 'C' },
      ]}
    />
  )
}

describe('Segmented — roving tabindex và phím mũi tên', () => {
  it('chỉ lựa chọn hiện tại nằm trong thứ tự Tab', () => {
    render(<Demo />)
    expect(screen.getByRole('radio', { name: 'A' })).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('radio', { name: 'B' })).toHaveAttribute('tabindex', '-1')
  })
  it('mũi tên di chuyển và chọn, vòng quanh hai đầu', () => {
    render(<Demo />)
    const group = screen.getByRole('radiogroup')
    fireEvent.keyDown(group, { key: 'ArrowRight' })
    expect(screen.getByRole('radio', { name: 'B' })).toBeChecked()
    fireEvent.keyDown(group, { key: 'ArrowLeft' })
    fireEvent.keyDown(group, { key: 'ArrowLeft' })
    expect(screen.getByRole('radio', { name: 'C' })).toBeChecked()
    fireEvent.keyDown(group, { key: 'Home' })
    expect(screen.getByRole('radio', { name: 'A' })).toBeChecked()
    fireEvent.keyDown(group, { key: 'End' })
    expect(screen.getByRole('radio', { name: 'C' })).toBeChecked()
  })
  it('gợi ý của lựa chọn hiện tại hiện thành chữ (không chỉ là tooltip)', () => {
    render(<Demo />)
    expect(screen.getByText('gợi ý A')).toBeVisible()
    fireEvent.click(screen.getByRole('radio', { name: 'B' }))
    expect(screen.getByText('gợi ý B')).toBeVisible()
  })
})
