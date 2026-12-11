import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button, Card, Notice, PageHeader, Segmented, Slider, Toggle } from '../../design'
import { getStages, type StageId } from '../../content/violin'
import { t } from '../../i18n'
import { validateImport, hasProgress, SESSION_MINUTES_OPTIONS, A4_MAX, A4_MIN, DEFAULT_SETTINGS, TOL_GAP, TOL_GOOD_MAX, TOL_GOOD_MIN, TOL_NEAR_MAX, useProgress, type ExerciseFeedback, type Lang, START_DELAY_OPTIONS, type StartDelay, type SessionMinutes, type Theme, LATENCY_MAX, LATENCY_MIN } from '../../store/progress'


/** Hộp xác nhận: tự cuộn vào giữa màn hình và nhận focus khi vừa hiện (người dùng bàn phím/đọc màn hình không bị bỏ lại). */
function FocusOnMount({ children, onEscape, returnFocusId }: { children: ReactNode; onEscape: () => void; returnFocusId: string }) {
  const ref = useRef<HTMLDivElement>(null)
  // Đóng hộp (Esc, Huỷ, xác nhận) thì trả tiêu điểm về nút đã mở nó, không để rơi về đầu trang.
  useEffect(
    () => () => {
      window.setTimeout(() => document.getElementById(returnFocusId)?.focus({ preventScroll: true }), 0)
    },
    [returnFocusId],
  )
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })
    el.focus({ preventScroll: true })
  }, [])
  return (
    <div
      ref={ref}
      tabIndex={-1}
      data-testid="confirm-box"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation()
          onEscape()
        }
      }} className="rounded-[var(--radius-md)] outline-none focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--c-focus)]">
      {children}
    </div>
  )
}

/** Đổi ngôn ngữ dựng lại cả cây: đặt cờ để trang Cài đặt trả tiêu điểm về ô chọn ngôn ngữ sau khi dựng lại. */
let refocusLanguage = false

export default function SettingsPage() {
  const settings = useProgress((s) => s.settings)
  const unlockAll = useProgress((s) => s.unlockAll)
  const update = useProgress((s) => s.updateSettings)
  const setUnlockAll = useProgress((s) => s.setUnlockAll)
  const exportData = useProgress((s) => s.exportData)
  const importData = useProgress((s) => s.importData)
  const resetAll = useProgress((s) => s.resetAll)
  const fileRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<{ tone: 'good' | 'danger'; text: string } | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [pendingImport, setPendingImport] = useState<unknown>(null)
  const current = useProgress.getState
  const langBox = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!refocusLanguage) return
    refocusLanguage = false
    langBox.current?.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]')?.focus()
  }, [])

  function doExport() {
    const data = { ...exportData(), unlockAll }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `virtuosolo-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function applyImport(raw: unknown) {
    const ok = importData(raw)
    if (ok && typeof raw === 'object' && raw !== null && (raw as { unlockAll?: unknown }).unlockAll === true) setUnlockAll(true)
    setMessage(ok ? { tone: 'good', text: t.settings.importOk } : { tone: 'danger', text: t.settings.importFail })
    setPendingImport(null)
  }

  async function onFile(file: File | undefined) {
    if (!file) return
    setPendingImport(null)
    try {
      const raw: unknown = JSON.parse(await file.text())
      if (!validateImport(raw)) {
        setMessage({ tone: 'danger', text: t.settings.importFail })
      } else if (hasProgress(current())) {
        // Đã có tiến độ: hỏi trước khi ghi đè.
        setMessage(null)
        setPendingImport(raw)
      } else {
        applyImport(raw)
      }
    } catch {
      setMessage({ tone: 'danger', text: t.settings.importFail })
    }
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t.settings.title} />

      <Card className="space-y-5">
        <h2>{t.settings.appearance}</h2>
        <div>
          <p className="mb-2 font-medium">{t.settings.theme}</p>
          <Segmented<Theme>
            label={t.settings.theme}
            value={settings.theme}
            onChange={(theme) => update({ theme })}
            options={[
              { value: 'system', label: t.settings.themeSystem },
              { value: 'light', label: t.settings.themeLight },
              { value: 'dark', label: t.settings.themeDark },
            ]}
          />
        </div>
        <div>
          <p className="mb-2 font-medium">{t.settings.language}</p>
          <div ref={langBox}>
          <Segmented<Lang>
            label={t.settings.language}
            value={settings.lang}
            onChange={(lang) => {
              if (lang !== settings.lang) refocusLanguage = true
              update({ lang })
            }}
            options={[
              { value: 'vi', label: t.settings.langVi },
              { value: 'en', label: t.settings.langEn },
            ]}
          />
          </div>
          <p className="mt-1 text-sm text-ink-soft">{t.settings.languageHint}</p>
        </div>
      </Card>

      <Card className="space-y-5">
        <h2>{t.settings.audio}</h2>
        <div>
          <Slider label={t.settings.a4} value={settings.a4} min={A4_MIN} max={A4_MAX} format={(v) => `${v} ${t.common.hz}`} onChange={(a4) => update({ a4 })} />
          <p className="text-sm text-ink-soft">{t.settings.a4Hint}</p>
        </div>
        <div>
          <Slider label={t.settings.tolGood} value={settings.tolGood} min={TOL_GOOD_MIN} max={TOL_GOOD_MAX} format={t.settings.centTol} onChange={(tolGood) => update({ tolGood })} />
          <p className="text-sm text-ink-soft">{t.settings.rangeMinMax(TOL_GOOD_MIN, TOL_GOOD_MAX)}</p>
        </div>
        <div>
          <Slider label={t.settings.tolNear} value={settings.tolNear} min={settings.tolGood + TOL_GAP} max={TOL_NEAR_MAX} format={t.settings.centTol} onChange={(tolNear) => update({ tolNear })} />
          <p className="text-sm text-ink-soft">{t.settings.rangeMinMax(settings.tolGood + TOL_GAP, TOL_NEAR_MAX)}</p>
        </div>
        {/* Dải 3 vùng Chuẩn | Gần | Lệch cập nhật trực tiếp theo thanh trượt (ẩn chữ trong ô khi vùng quá hẹp, luôn giữ đủ nhãn bên dưới) */}
        {(() => {
          const goodPct = (settings.tolGood / TOL_NEAR_MAX) * 100
          const nearPct = ((settings.tolNear - settings.tolGood) / TOL_NEAR_MAX) * 100
          const offPct = 100 - goodPct - nearPct
          return (
            <div
              role="img"
              aria-label={`${t.settings.tolZoneLabel}: ${t.settings.zoneGood} 0–${settings.tolGood}, ${t.settings.zoneNear} ${settings.tolGood}–${settings.tolNear}, ${t.settings.zoneOff} > ${settings.tolNear} ${t.common.cents}`}
              data-testid="tol-zone-bar"
              className="space-y-1.5"
            >
              <div className="flex h-8 w-full overflow-hidden rounded-[var(--radius-sm)] border border-line text-xs font-semibold">
                <div
                  className="flex min-w-1 items-center justify-center border-r border-good bg-good-soft px-1 text-good transition-[width] duration-150"
                  style={{ width: `${goodPct}%` }}
                >
                  {goodPct >= 14 ? t.settings.zoneGood : null}
                </div>
                <div
                  className="flex min-w-1 items-center justify-center border-r border-near bg-near-soft px-1 text-near transition-[width] duration-150"
                  style={{ width: `${nearPct}%` }}
                >
                  {nearPct >= 14 ? t.settings.zoneNear : null}
                </div>
                {offPct > 0 && (
                  <div className="flex min-w-1 flex-1 items-center justify-center bg-bad-soft px-1 text-bad">
                    {offPct >= 14 ? t.settings.zoneOff : null}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap justify-between gap-2 text-xs text-ink-soft">
                <span>{t.settings.zoneGood}: ±{settings.tolGood}</span>
                <span>{t.settings.zoneNear}: ±{settings.tolNear}</span>
                <span>{t.settings.zoneOff}: &gt;±{settings.tolNear} {t.common.cents}</span>
              </div>
            </div>
          )
        })()}
        <p className="text-sm text-ink-soft">{t.settings.tolHint}</p>
        <p className="text-sm text-ink-soft" data-testid="cent-explain">
          {t.cent.explain}
        </p>
        <div>
          <Slider label={t.settings.latency} value={settings.latencyOffsetMs} min={LATENCY_MIN} max={LATENCY_MAX} step={5} format={t.settings.latencyValue} onChange={(latencyOffsetMs) => update({ latencyOffsetMs })} />
          <p className="text-sm text-ink-soft">{t.settings.latencyRange(LATENCY_MIN, LATENCY_MAX)}</p>
          <p className="mt-1 text-sm text-ink-soft">{t.settings.latencyHint}</p>
        </div>
        <Button variant="secondary" onClick={() => update({ a4: DEFAULT_SETTINGS.a4, tolGood: DEFAULT_SETTINGS.tolGood, tolNear: DEFAULT_SETTINGS.tolNear, latencyOffsetMs: DEFAULT_SETTINGS.latencyOffsetMs })}>
          {t.settings.reset}
        </Button>
      </Card>

      <Card className="space-y-5">
        <h2>{t.settings.practiceSection}</h2>
        <div>
          <p className="mb-2 font-medium">{t.settings.sessionMinutes}</p>
          <Segmented<SessionMinutes>
            label={t.settings.sessionMinutes}
            value={settings.sessionMinutes}
            onChange={(sessionMinutes) => update({ sessionMinutes })}
            options={SESSION_MINUTES_OPTIONS.map((n) => ({ value: n, label: t.settings.sessionMinutesOption(n) }))}
          />
        </div>
        <div>
          <p className="mb-2 font-medium">{t.settings.exerciseFeedback}</p>
          <Segmented<ExerciseFeedback>
            label={t.settings.exerciseFeedback}
            value={settings.exerciseFeedback}
            onChange={(exerciseFeedback) => update({ exerciseFeedback })}
            options={[
              { value: 'listen', label: t.practice.modeListen },
              { value: 'look', label: t.practice.modeLook },
              { value: 'self', label: t.practice.modeSelf },
            ]}
          />
          <p className="mt-1 text-sm text-ink-soft">{t.settings.exerciseFeedbackHint}</p>
        </div>
        <div>
          <p className="mb-2 font-medium">{t.settings.startDelay}</p>
          <Segmented<StartDelay>
            label={t.settings.startDelay}
            value={settings.startDelaySec ?? 0}
            onChange={(startDelaySec) => update({ startDelaySec })}
            options={START_DELAY_OPTIONS.map((n) => ({ value: n, label: t.practice.startDelayOption(n) }))}
          />
          <p className="mt-1 text-sm text-ink-soft">{t.settings.startDelayHint}</p>
        </div>
      </Card>

      <Card className="space-y-3">
        <h2>{t.settings.learning}</h2>
        <Toggle checked={unlockAll} onChange={setUnlockAll} label={t.settings.unlockAll} hint={t.settings.unlockAllHint} />
        {unlockAll && (
          <div>
            <p className="mb-2 font-medium">{t.today.stageQuestionTitle}</p>
            <Segmented<string>
              label={t.today.stageQuestionTitle}
              value={settings.startStage === null ? '' : String(settings.startStage)}
              onChange={(v) => update({ startStage: Number(v) as StageId })}
              options={getStages().filter((s) => !s.comingSoon).map((s) => ({ value: String(s.id), label: `${s.id} · ${s.title}` }))}
            />
          </div>
        )}
      </Card>

      <Card className="space-y-4">
        <h2>{t.settings.data}</h2>
        <p className="text-ink-soft">{t.settings.dataBody}</p>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={doExport}>
            {t.settings.export}
          </Button>
          <Button id="settings-import-btn" variant="secondary" onClick={() => fileRef.current?.click()}>
            {t.settings.import}
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            aria-label={t.settings.importLabel}
            tabIndex={-1}
            data-testid="import-file"
            onChange={(e) => void onFile(e.target.files?.[0])}
          />
        </div>
        {pendingImport !== null && (
          <FocusOnMount onEscape={() => setPendingImport(null)} returnFocusId="settings-import-btn">
          <Notice
            tone="warn"
            role="alert"
            title={t.settings.importConfirmTitle}
            action={
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => applyImport(pendingImport)}>{t.settings.importConfirmYes}</Button>
                <Button variant="secondary" onClick={() => setPendingImport(null)}>
                  {t.common.cancel}
                </Button>
              </div>
            }
          >
            {t.settings.importConfirmBody}
          </Notice>
          </FocusOnMount>
        )}
        {message && (
          <Notice tone={message.tone} role="status">
            {message.text}
          </Notice>
        )}
        {confirmReset ? (
          <FocusOnMount onEscape={() => setConfirmReset(false)} returnFocusId="settings-reset-btn">
          <Notice
            tone="danger"
            role="alert"
            title={t.settings.resetConfirmTitle}
            action={
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="danger"
                  onClick={() => {
                    resetAll()
                    setConfirmReset(false)
                    setMessage({ tone: 'good', text: t.settings.resetDone })
                  }}
                >
                  {t.settings.resetConfirmYes}
                </Button>
                <Button variant="secondary" onClick={() => setConfirmReset(false)}>
                  {t.common.cancel}
                </Button>
              </div>
            }
          >
            {t.settings.resetConfirmBody}
          </Notice>
          </FocusOnMount>
        ) : (
          <Button id="settings-reset-btn" variant="ghost" className="!text-bad" onClick={() => setConfirmReset(true)}>
            {t.settings.resetAll}
          </Button>
        )}
      </Card>

      <p className="text-sm text-ink-faint">
        {t.settings.about} · {t.settings.aboutBody} {__APP_VERSION__} · {t.settings.buildDate} {__BUILD_DATE__}
      </p>
    </div>
  )
}
