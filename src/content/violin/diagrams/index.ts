import type { ComponentType } from 'react'
import type { DiagramId } from '../types'
import { BowContactPointDiagram } from './BowContactPointDiagram'
import { BowHoldDiagram } from './BowHoldDiagram'
import { BowPartsDiagram } from './BowPartsDiagram'
import { ElbowLevelsDiagram } from './ElbowLevelsDiagram'
import { LeftHandFrameDiagram } from './LeftHandFrameDiagram'
import { LeftWristDiagram } from './LeftWristDiagram'
import { PatternHigh2Diagram } from './PatternHigh2Diagram'
import { PatternLow2Diagram } from './PatternLow2Diagram'
import { PostureAngleDiagram } from './PostureAngleDiagram'
import { VibratoMotionDiagram } from './VibratoMotionDiagram'
import { ViolinPartsDiagram } from './ViolinPartsDiagram'

export const diagramComponents: Record<DiagramId, ComponentType> = {
  'violin-parts': ViolinPartsDiagram,
  'bow-parts': BowPartsDiagram,
  'bow-hold': BowHoldDiagram,
  'bow-contact-point': BowContactPointDiagram,
  'elbow-levels': ElbowLevelsDiagram,
  'posture-angle': PostureAngleDiagram,
  'left-wrist': LeftWristDiagram,
  'pattern-high2': PatternHigh2Diagram,
  'pattern-low2': PatternLow2Diagram,
  'left-hand-frame': LeftHandFrameDiagram,
  'vibrato-motion': VibratoMotionDiagram,
}
