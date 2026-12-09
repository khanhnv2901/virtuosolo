import { lazy } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router'
import { PageHeader } from '../design'
import { t } from '../i18n'
import { Layout } from './Layout'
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

export function App() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '')
  return (
    <BrowserRouter basename={basename}>
      <AppRoutes />
    </BrowserRouter>
  )
}
