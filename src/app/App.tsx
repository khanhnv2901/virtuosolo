import { Fragment, useEffect, useState } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router'
import { PageHeader } from '../design'
import { getLanguage, t, type Lang } from '../i18n'
import { useProgress } from '../store/progress'
import { applyLanguage } from './language'
import { Layout } from './Layout'
import { lazyPage as lazy } from './lazyPage'
import { ExerciseEmbedContext, ToolEmbedContext } from './embedContext'
import { exerciseEmbeds, toolEmbeds } from './embeds'
import HomePage from '../features/home/HomePage'
import ToolsHub from './ToolsHub'

const LearnMap = lazy(() => import('../features/learn/LearnMap'))
const LessonPage = lazy(() => import('../features/learn/LessonPage'))
const TunerPage = lazy(() => import('../features/tuner/TunerPage'))
const MetronomePage = lazy(() => import('../features/metronome/MetronomePage'))
const DronePage = lazy(() => import('../features/drone/DronePage'))
const FingerboardPage = lazy(() => import('../features/fingerboard/FingerboardPage'))
const PracticeLibrary = lazy(() => import('../features/practice/PracticeLibrary'))
const PracticePage = lazy(() => import('../features/practice/PracticePage'))
const ProgressPage = lazy(() => import('../features/progress/ProgressPage'))
const SettingsPage = lazy(() => import('../features/settings/SettingsPage'))
const VibratoPage = lazy(() => import('../features/vibrato/VibratoPage'))
const MirrorPage = lazy(() => import('../features/mirror/MirrorPage'))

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
