import { createElement, lazy, type ComponentType } from 'react'

/** React.lazy nhớ cả kết quả lỗi; muốn "thử lại" sau khi mất mạng phải tạo lại bản lazy. Chỉ trang đã lỗi mới bị tạo lại. */
const failedResetters = new Set<() => void>()

type Loose = ComponentType<Record<string, unknown>>

/** Như `lazy`, nhưng có thể thử nạp lại chunk sau lỗi (xem `retryLazyPages`). Giữ nguyên kiểu của component gốc. */
export function lazyPage<C extends ComponentType<never>>(factory: () => Promise<{ default: C }>): C {
  const make = (): ReturnType<typeof lazy<Loose>> =>
    lazy(() =>
      (factory as unknown as () => Promise<{ default: Loose }>)().catch((error: unknown) => {
        failedResetters.add(() => {
          inner = make()
        })
        throw error
      }),
    )
  let inner = make()
  const Page = (props: Record<string, unknown>) => createElement(inner, props)
  return Page as unknown as C
}

export function retryLazyPages(): void {
  const pending = [...failedResetters]
  failedResetters.clear()
  pending.forEach((reset) => reset())
}
