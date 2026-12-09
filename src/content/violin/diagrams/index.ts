import type { ComponentType } from 'react'
import type { DiagramId } from '../types'
import { BowContactPointDiagram } from './BowContactPointDiagram'
import { BowHoldDiagram } from './BowHoldDiagram'
import { BowPartsDiagram } from './BowPartsDiagram'
import { ElbowLevelsDiagram } from './ElbowLevelsDiagram'
import { LeftWristDiagram } from './LeftWristDiagram'
import { PostureAngleDiagram } from './PostureAngleDiagram'
import { ViolinPartsDiagram } from './ViolinPartsDiagram'

export const diagramComponents: Record<DiagramId, ComponentType> = {
  'violin-parts': ViolinPartsDiagram,
  'bow-parts': BowPartsDiagram,
  'bow-hold': BowHoldDiagram,
  'bow-contact-point': BowContactPointDiagram,
  'elbow-levels': ElbowLevelsDiagram,
  'posture-angle': PostureAngleDiagram,
  'left-wrist': LeftWristDiagram,
}
