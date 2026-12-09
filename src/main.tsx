import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { App } from './app/App'
import { applyLanguage } from './app/language'
import { useProgress } from './store/progress'
import './index.css'

registerSW({ immediate: true })

const root = document.getElementById('root')
if (root) {
  // Nạp đúng ngôn ngữ trước khi dựng giao diện để không nháy sai ngôn ngữ.
  void applyLanguage(useProgress.getState().settings.lang).then((applied) => {
    if (applied === null) {
      // Không nạp được cả tiếng Việt: hiện thông báo tối thiểu thay vì trang trắng.
      root.textContent = 'Could not load the app. Please check your connection and reload the page.'
      return
    }
    createRoot(root).render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  })
}
