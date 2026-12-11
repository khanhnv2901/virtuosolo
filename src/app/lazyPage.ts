import { createElement, lazy, type ComponentType } from 'react'

/** React.lazy nhớ cả kết quả lỗi; muốn "thử lại" sau khi mất mạng phải tạo lại bản lazy. Các hàm đặt lại nằm ở đây. */
const resetters = new Set<() => void>()

type Loose = ComponentType<Record<string, unknown>>

/** Như `lazy`, nhưng có thể thử nạp lại chunk sau lỗi (xem `retryLazyPages`). Giữ nguyên kiểu của component gốc. */
export function lazyPage<C extends ComponentType<never>>(factory: () => Promise<{ default: C }>): C {
  let inner = lazy(factory as unknown as () => Promise<{ default: Loose }>)
  resetters.add(() => {
    inner = lazy(factory as unknown as () => Promise<{ default: Loose }>)
  })
  const Page = (props: Record<string, unknown>) => createElement(inner, props)
  return Page as unknown as C
}

export function retryLazyPages(): void {
  resetters.forEach((reset) => reset())
}
