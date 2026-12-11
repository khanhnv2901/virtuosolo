import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { applyLanguage } from './app/language'
import { watchPersistentStorage } from './app/persistStorage'
import { registerServiceWorker } from './app/pwa'
import { preloadForPath } from './app/routeLoaders'
import { LOAD_ERROR } from './i18n/fallback'
import { useProgress } from './store/progress'
import './index.css'

void registerServiceWorker()
watchPersistentStorage()

const root = document.getElementById('root')
if (root) {
  // Nạp chunk của trang đang mở song song với từ điển, không đợi dựng cây React.
  preloadForPath(location.pathname.slice(import.meta.env.BASE_URL.length - 1))
  // Nạp đúng ngôn ngữ trước khi dựng giao diện để không nháy sai ngôn ngữ.
  void applyLanguage(useProgress.getState().settings.lang).then((applied) => {
    if (applied === null) {
      // Không nạp được cả tiếng Việt: hiện thông báo tối thiểu thay vì trang trắng.
      root.textContent = LOAD_ERROR
      return
    }
    createRoot(root).render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  })
}
