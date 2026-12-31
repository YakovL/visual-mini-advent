import type { CSSProperties, Ref } from 'react'
import type { AdventItem } from './advent'

interface DoorProps {
  item: AdventItem
  index: number
  /** extra margin (%) shifting the door from its side toward the center */
  shift: number
  /** resting angle (deg) of the opened flap, negative = folded back */
  openAngle: number
  open: boolean
  onToggle: () => void
  /** `d` attribute of the trail, expressed in container coordinates */
  printD: string
  /** viewBox mapping the door's rect inside the container onto the print svg */
  viewBox?: string
  ref?: Ref<HTMLDivElement>
}

export default function Door({
  item,
  index,
  shift,
  openAngle,
  open,
  onToggle,
  printD,
  viewBox,
  ref,
}: DoorProps) {
  return (
    <div
      ref={ref}
      className={`door pos-${index % 2}${open ? ' open' : ''}`}
      style={{ '--shift': `${shift}%` } as CSSProperties}
      role="button"
      tabIndex={0}
      aria-pressed={open}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onToggle()
        }
      }}
    >
      <div className="door-content">{item.text}</div>
      <div
        className="door-flap"
        style={{ '--open-angle': `${openAngle}deg` } as CSSProperties}
      >
        <div className="door-face door-front">
          {printD && viewBox && (
            <svg
              className="door-print"
              viewBox={viewBox}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d={printD} stroke="url(#trail-grad)" />
            </svg>
          )}
          <span className="door-num">{index + 1}</span>
        </div>
        <div className="door-face door-back" />
      </div>
    </div>
  )
}
