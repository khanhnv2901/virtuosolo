import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

function Base({ size = 24, children, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  )
}

export const HomeIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 11.5 12 5l8 6.5" />
    <path d="M6 10.5V19h12v-8.5" />
    <path d="M10 19v-5h4v5" />
  </Base>
)
export const BookIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 5.5C7.5 4.5 10 4.7 12 6c2-1.3 4.5-1.5 7-.5V19c-2.500-1-5-.8-7 .5-2-1.300-4.500-1.500-7-.5Z" />
    <path d="M12 6v13.500" />
  </Base>
)
export const ToolsIcon = (p: IconProps) => (
  <Base {...p}>
    <rect x="4.500" y="4.500" width="6" height="6" rx="1.500" />
    <rect x="13.500" y="4.500" width="6" height="6" rx="1.500" />
    <rect x="4.500" y="13.500" width="6" height="6" rx="1.500" />
    <rect x="13.500" y="13.500" width="6" height="6" rx="1.500" />
  </Base>
)
export const ChartIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 19V11" />
    <path d="M10 19V6" />
    <path d="M15 19v-9" />
    <path d="M20 19V4" />
  </Base>
)
export const SettingsIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1" />
    <circle cx="15" cy="7" r="2" />
    <circle cx="9" cy="12" r="2" />
    <circle cx="17" cy="17" r="2" />
  </Base>
)
export const PlayIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M8 5.500v13l11-6.500Z" fill="currentColor" />
  </Base>
)
export const StopIcon = (p: IconProps) => (
  <Base {...p}>
    <rect x="6.500" y="6.500" width="11" height="11" rx="1.500" fill="currentColor" />
  </Base>
)
export const MicIcon = (p: IconProps) => (
  <Base {...p}>
    <rect x="9" y="3.500" width="6" height="11" rx="3" />
    <path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3M9 21h6" />
  </Base>
)
export const SpeakerIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 9.500h3.500L13 6v12l-4.500-3.500H5Z" />
    <path d="M16 9.500a3.500 3.500 0 0 1 0 5M18.500 7a7 7 0 0 1 0 10" />
  </Base>
)
/** Drone: nốt kéo dài (đầu nốt + dấu fermata) — không giống biểu tượng âm lượng. */
export const DroneIcon = (p: IconProps) => (
  <Base {...p}>
    <ellipse cx="12" cy="16.500" rx="4" ry="3" />
    <path d="M7 10a5 5 0 0 1 10 0" />
    <circle cx="12" cy="7.500" r="0.900" fill="currentColor" stroke="none" />
  </Base>
)
export const PlusIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 5v14M5 12h14" />
  </Base>
)
export const MinusIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 12h14" />
  </Base>
)
export const CheckIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="m5 12.500 4.500 4.500L19 7.500" />
  </Base>
)
export const LockIcon = (p: IconProps) => (
  <Base {...p}>
    <rect x="5.500" y="10.500" width="13" height="9" rx="2" />
    <path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500" />
  </Base>
)
export const FlameIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3c.5 3-3.500 4.500-3.500 9a3.500 3.500 0 0 0 7 0c0-1.500-.7-2.500-1.500-3.500 0 1.500-1 2-1.500 2 .500-2.500-.500-5.500-.500-7.500Z" />
  </Base>
)
export const ClockIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.500" />
    <path d="M12 7.500V12l3 2" />
  </Base>
)
export const ChevronRightIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="m9.500 6 6 6-6 6" />
  </Base>
)
export const ArrowLeftIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </Base>
)
export const AlertIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 4 3 19.500h18Z" />
    <path d="M12 10v4.500M12 17.500v.01" />
  </Base>
)
export const InfoIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.500" />
    <path d="M12 11v5M12 8v.01" />
  </Base>
)
export const ArrowUpIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 19V5M6 11l6-6 6 6" />
  </Base>
)
export const ArrowDownIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 5v14M6 13l6 6 6-6" />
  </Base>
)

/** Dấu hiệu thương hiệu: cuộn xoắn đàn violin cách điệu. */
export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <rect width="40" height="40" rx="11" fill="var(--c-accent)" />
      <path
        d="M22 8c-6 0-9 4-9 8.500 0 4.500 3.500 7 7 6.500 3-.4 4.500-2.700 4-5-.4-1.800-2-2.800-3.600-2.400-1.400.4-1.900 1.800-1.300 2.800"
        fill="none"
        stroke="var(--c-accent-ink)"
        strokeWidth="2.200"
        strokeLinecap="round"
      />
      <path d="M20 24v9" stroke="var(--c-rosin)" strokeWidth="2.200" strokeLinecap="round" />
    </svg>
  )
}

/** Đồng hồ cao độ: cung + kim. */
export const TunerIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4.500 16a8 8 0 0 1 15 0" />
    <path d="M12 16 15.500 9.500" />
    <circle cx="12" cy="16" r="1.200" fill="currentColor" />
    <path d="M7 20h10" />
  </Base>
)

/** Cần đàn: bốn dây và các chấm ngón. */
export const FingerboardIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M8 3.500 6 20.500M11 3.500 10 20.500M14 3.500 14 20.500M17 3.500 18 20.500" />
    <circle cx="10.500" cy="9" r="1.700" fill="currentColor" stroke="none" />
    <circle cx="14.500" cy="13" r="1.700" fill="currentColor" stroke="none" />
    <circle cx="7.500" cy="16" r="1.700" fill="currentColor" stroke="none" />
  </Base>
)

/** Metronome: thân hình thang và con lắc. */
export const MetronomeIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M8.500 20.500h7L17 6l-2.500-2.500h-5L7 6Z" />
    <path d="M12 16 15 7" />
    <circle cx="13.600" cy="10.500" r="1.200" fill="currentColor" />
  </Base>
)

/** Máy đo rung ngón: đường cao độ lượn sóng trên một vạch nốt. */
export const VibratoIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M3 12h18" opacity=".45" />
    <path d="M3 12c1.200-5 2.300-5 3.500 0s2.300 5 3.500 0 2.300-5 3.500 0 2.300 5 3.500 0 1.200-3 1.500-3" />
    <path d="M4 20h16" />
  </Base>
)

export const MirrorIcon = (p: IconProps) => (
  <Base {...p}>
    <rect x="5" y="3" width="14" height="14" rx="7" />
    <path d="M12 17v4" />
    <path d="M8.5 21h7" />
    <path d="M9 9.5c.8-1 1.8-1.5 3-1.5" />
  </Base>
)

export const RecordIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="7" />
    <circle cx="12" cy="12" r="3" fill="currentColor" />
  </Base>
)

export const DownloadIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 4v11" />
    <path d="m7.5 11 4.5 4.5 4.5-4.5" />
    <path d="M5 19.5h14" />
  </Base>
)

export const TrashIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 7h14" />
    <path d="M9.5 7V4.5h5V7" />
    <path d="M7 7l.8 12.5h8.4L17 7" />
  </Base>
)

export const SwitchCameraIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 8.5V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v1.5" />
    <path d="M20 15.5V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1.5" />
    <path d="m8 11.5-3.5-3-3.5 3" transform="translate(2 0)" />
    <path d="m16 12.5 3.5 3 3.5-3" transform="translate(-2 0)" />
  </Base>
)

export const PauseIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M9 5v14" strokeWidth={3} />
    <path d="M15 5v14" strokeWidth={3} />
  </Base>
)
