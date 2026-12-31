import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { adventItems } from './advent'
import Door from './Door'
import MediaModal, { type Media } from './MediaModal'
import './App.css'

const STORAGE_KEY = 'advent-open-doors'

// Take over scroll position so reloads start at the bottom (door 1),
// not wherever the browser left off.
if ('scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual'
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rng = mulberry32(0xad7e0c)
/** per-door offset (%) pulling the door from its zigzag side toward center */
const DOOR_SHIFTS = adventItems.map(() => rng() * 25)
/** per-door flap resting angle, 110–150° folded back */
const OPEN_ANGLES = adventItems.map(() => -(110 + rng() * 40))
/** ratio toward the horizontal center for the trail's bottom/top ends */
const TRAIL_END_SHIFTS = [0.25 + rng() * 0.5, 0.25 + rng() * 0.5]

const TRAIL_STOPS: [number, string][] = [
  [0, '#ff4e50'],
  [0.18, '#ff9f1c'],
  [0.36, '#ffd23f'],
  [0.54, '#3ddc84'],
  [0.72, '#00c2ff'],
  [0.9, '#b46bff'],
  [1, '#ff5da2'],
]

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

function readOpenDoors(): number[] {
  try {
    const parsed: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? '[]',
    )
    return Array.isArray(parsed)
      ? parsed.filter((n) => Number.isInteger(n))
      : []
  } catch {
    return []
  }
}

/** Catmull-Rom spline through the given points, as an SVG path `d`. */
function smoothPath(pts: { x: number; y: number }[]): string {
  if (pts.length < 2) return ''
  let d = `M ${pts[0].x} ${pts[0].y}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(pts.length - 1, i + 2)]
    const c1x = p1.x + (p2.x - p0.x) / 6
    const c1y = p1.y + (p2.y - p0.y) / 6
    const c2x = p2.x - (p3.x - p1.x) / 6
    const c2y = p2.y - (p3.y - p1.y) / 6
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`
  }
  return d
}

function App() {
  const [openDoors, setOpenDoors] = useState<number[]>(readOpenDoors)
  const [media, setMedia] = useState<Media | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const doorRefs = useRef<(HTMLDivElement | null)[]>([])
  const [metrics, setMetrics] = useState<{
    w: number
    h: number
    doors: Rect[]
  } | null>(null)

  useLayoutEffect(() => {
    window.scrollTo(0, document.documentElement.scrollHeight)
  }, [])

  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container) return
    const measure = () => {
      const cr = container.getBoundingClientRect()
      setMetrics({
        w: cr.width,
        h: cr.height,
        doors: doorRefs.current.map((el) => {
          const r = el?.getBoundingClientRect()
          return r
            ? { x: r.left - cr.left, y: r.top - cr.top, w: r.width, h: r.height }
            : { x: 0, y: 0, w: 0, h: 0 }
        }),
      })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(container)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(openDoors))
  }, [openDoors])

  const trail = useMemo(() => {
    if (!metrics) return ''
    const cx = metrics.w / 2
    const centers = metrics.doors
      .map((r) => {
        const doorCx = r.x + r.w / 2
        return {
          x: doorCx + Math.sign(cx - doorCx) * r.w * 0.28,
          y: r.y + r.h / 2,
        }
      })
      .sort((a, b) => b.y - a.y)
    if (!centers.length) return ''
    return smoothPath([
      {
        x: centers[0].x + (cx - centers[0].x) * TRAIL_END_SHIFTS[0],
        y: metrics.h + 80,
      },
      ...centers,
      {
        x:
          centers[centers.length - 1].x +
          (cx - centers[centers.length - 1].x) * TRAIL_END_SHIFTS[1],
        y: -80,
      },
    ])
  }, [metrics])

  const toggleDoor = (i: number) =>
    setOpenDoors((open) =>
      open.includes(i) ? open.filter((n) => n !== i) : [...open, i],
    )

  return (
    <>
      <button
        type="button"
        className="reset"
        aria-label="Close all doors"
        title="Close all doors"
        onClick={() => setOpenDoors([])}
      >
        ↻
      </button>
      <div className="page" ref={containerRef}>
        {metrics && (
          <svg
            className="trail"
            viewBox={`0 0 ${metrics.w} ${metrics.h}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="trail-grad"
                x1="0"
                y1={metrics.h}
                x2="0"
                y2="0"
                gradientUnits="userSpaceOnUse"
              >
                {TRAIL_STOPS.map(([offset, color]) => (
                  <stop key={offset} offset={offset} stopColor={color} />
                ))}
              </linearGradient>
            </defs>
            <path d={trail} stroke="url(#trail-grad)" />
          </svg>
        )}
        <main className="doors">
          {adventItems.map((item, i) => (
            <Door
              key={i}
              ref={(el) => {
                doorRefs.current[i] = el
              }}
              index={i}
              item={item}
              shift={DOOR_SHIFTS[i]}
              openAngle={OPEN_ANGLES[i]}
              open={openDoors.includes(i)}
              onToggle={() => toggleDoor(i)}
              onOpenMedia={setMedia}
              printD={trail}
              viewBox={
                metrics
                  ? `${metrics.doors[i].x} ${metrics.doors[i].y} ${metrics.doors[i].w} ${metrics.doors[i].h}`
                  : undefined
              }
            />
          ))}
        </main>
        <footer className="page-footer">
          <div className="page-heading">
            <h1 className="page-title">Visual treasures advent</h1>
            <p className="page-subtitle">Unleash your imagination!</p>
          </div>
        </footer>
      </div>
      {media && <MediaModal media={media} onClose={() => setMedia(null)} />}
    </>
  )
}

export default App
