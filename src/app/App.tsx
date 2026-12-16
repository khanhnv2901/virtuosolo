import { Fragment, useEffect, useState } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router'
import { PageHeader } from '../design'
import { getLanguage, t, type Lang } from '../i18n'
import { useProgress } from '../store/progress'
import { applyLanguage } from './language'
import { Layout } from './Layout'
import { lazyPage as lazy } from './lazyPage'
import { loaders } from './routeLoaders'
import { ExerciseEmbedContext, ToolEmbedContext } from './embedContext'
import { exerciseEmbeds, toolEmbeds } from './embeds'
import HomePage from '../features/home/HomePage'
import ToolsHub from './ToolsHub'

const LearnMap = lazy(loaders.learnMap)
const LessonPage = lazy(loaders.lesson)
const TunerPage = lazy(loaders.tuner)
const MetronomePage = lazy(loaders.metronome)
const DronePage = lazy(loaders.drone)
const FingerboardPage = lazy(loaders.fingerboard)
const PracticeLibrary = lazy(loaders.practiceLibrary)
const PracticePage = lazy(loaders.practice)
const ProgressPage = lazy(loaders.progress)
const SettingsPage = lazy(loaders.settings)
const VibratoPage = lazy(loaders.vibrato)
const MirrorPage = lazy(loaders.mirror)
const AboutPage = lazy(loaders.about)

function NotFound() {
  return (
    <div>
      <PageHeader title={t.app.notFoundTitle}>{t.app.notFoundBody}</PageHeader>
      <Link to="/" className="font-semibold">
        {t.app.backHome}
      </Link>
    </div>
  )
}

export function AppRoutes() {
  return (
    <ToolEmbedContext.Provider value={toolEmbeds}>
      <ExerciseEmbedContext.Provider value={exerciseEmbeds}>
      <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="hoc" element={<LearnMap />} />
            <Route path="hoc/:lessonId" element={<LessonPage />} />
            <Route path="cong-cu" element={<ToolsHub />} />
            <Route path="cong-cu/len-day" element={<TunerPage />} />
            <Route path="cong-cu/metronome" element={<MetronomePage />} />
            <Route path="cong-cu/drone" element={<DronePage />} />
            <Route path="cong-cu/can-dan" element={<FingerboardPage />} />
            <Route path="cong-cu/guong" element={<MirrorPage />} />
            <Route path="cong-cu/rung-ngon" element={<VibratoPage />} />
            <Route path="luyen-tap" element={<PracticeLibrary />} />
            <Route path="luyen-tap/:exerciseId" element={<PracticePage />} />
            <Route path="tien-do" element={<ProgressPage />} />
            <Route path="cai-dat" element={<SettingsPage />} />
            <Route path="gioi-thieu" element={<AboutPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
      </Routes>
      </ExerciseEmbedContext.Provider>
    </ToolEmbedContext.Provider>
  )
}

/**
 * Gốc ứng dụng. Ngôn ngữ nằm trong cài đặt; khi đổi (hoặc nhập dữ liệu có ngôn ngữ khác), nạp từ điển + giáo trình mới
 * rồi dựng lại toàn bộ cây (`key`) để mọi chuỗi đổi cùng lúc.
 */
export function App() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '')
  const lang = useProgress((s) => s.settings.lang)
  const [shown, setShown] = useState<Lang>(getLanguage())
  useEffect(() => {
    let cancelled = false
    void applyLanguage(lang).then(() => {
      if (!cancelled) setShown(getLanguage())
    })
    // Nếu ngôn ngữ yêu cầu không nạp được, `getLanguage()` vẫn là ngôn ngữ đang hiển thị (tiếng Việt) và app tiếp tục chạy.
    return () => {
      cancelled = true
    }
  }, [lang])
  return (
    <BrowserRouter basename={basename}>
      <Fragment key={shown}>
        <AppRoutes />
      </Fragment>
    </BrowserRouter>
  )
}
