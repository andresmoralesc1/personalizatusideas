'use client'

/**
 * Henry: a notebook-style editorial hero. A typed greeting docks into a ruled nav, the copy fades up line by line,
 * a highlighter draws across a word, and (on laptops) a pencil sketch sits on the paper with a rubber stamp pressed
 * beside it.
 *
 * Dependencies: react, motion
 *
 * Usage:
 *   <Henry greeting='Hola, somos Personaliza.' label='Taller en Cali' headline={<>Estampamos tus ideas</>} sketch={{ poster, width: 1280, height: 720 }} />
 *
 * Fonts are not bundled. Provide "Courier Prime" on the host page; the component falls back to Courier New / monospace.
 */

import { createContext, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { ComponentProps, CSSProperties, PointerEvent as ReactPointerEvent, ReactNode, RefObject, SVGProps } from 'react'
import { AnimatePresence, LayoutGroup, LazyMotion, MotionConfig, animate, domMax, m, useInView, useMotionValue } from 'motion/react'

/* ---------------------------------------------------------------------------------------------------------------
 * Public types
 * ------------------------------------------------------------------------------------------------------------- */

export interface HenryNavItem {
  /** Link label. */
  label: string
  /** Keyboard shortcut letter, shown in brackets and bound to the link. */
  key: string
  /** Link target. */
  href: string
  /** Marks the link for the current page (underline stays drawn). */
  current?: boolean
}

export interface HenryAvatar {
  /** Image URL (or data URI). `null` shows a pencil-outline placeholder. */
  src: string | null
  /** Alt text. Leave empty for decorative portraits. */
  alt?: string
}

export interface HenryExperience {
  /** Badge label, e.g. a technique or product line name. */
  label: string
  /** Role or specification shown in the card and read to screen readers. */
  role: string
  /** Period or turnaround shown in the card and read to screen readers. */
  period: string
  /** Class name for the badge fill (`bg-nb-tag-freelance`, `bg-nb-tag-startup` or `bg-nb-tag-studio`). */
  chip: string
  /** Class name for the badge dot (`bg-nb-dot-freelance`, `bg-nb-dot-startup` or `bg-nb-dot-studio`). */
  dot: string
}

export interface HenryAsset {
  /** Image URL (or data URI). */
  src: string
  /** Intrinsic width in px. */
  width: number
  /** Intrinsic height in px. */
  height: number
}

export interface HenrySketch {
  /** Optional video URL. The cursor scrubs it. Without it, `poster` is shown as a still. */
  src?: string
  /** Still image shown before the video is ready, or instead of it when `src` is omitted. */
  poster?: string
  /** Intrinsic width in px. Default 1280 (the clip is 16:9). */
  width: number
  /** Intrinsic height in px. Default 720. */
  height: number
}

export interface HenryTiming {
  /** Seconds before the first key is typed. Default 0.35. */
  typeStart?: number
  /** Seconds per character. Default 0.055. */
  typeSpeed?: number
  /** Random extra seconds per key. Default 0.04. */
  typeJitter?: number
  /** Extra pause after "," and ".", seconds. Default 0.16. */
  typePause?: number
  /** Seconds the finished greeting rests before docking. Default 0.45. */
  typeHold?: number
  /** Seconds for the move into the nav. Default 0.95. */
  dock?: number
  /** Seconds before nav links appear, counted from docking. Default 0.35. */
  nav?: number
  /** Seconds between nav links. Default 0.07. */
  navStagger?: number
  /** Seconds before the first content line, counted from docking. Default 0.55. */
  content?: number
  /** Seconds between content lines. Default 0.12. */
  stagger?: number
  /** Seconds each line takes to arrive. Default 0.75. */
  reveal?: number
  /** Px each line rises. Default 14. */
  rise?: number
  /** Pause before the highlighter starts, seconds. Default 0.15. */
  marker?: number
  /** Seconds for one highlighter pass. Default 0.95. */
  markerDraw?: number
  /** Seconds before the drawing fades in. Default 0.9. */
  sketch?: number
  /** Seconds the drawing takes to fade in. Default 1.1. */
  sketchFade?: number
  /** Seconds after the drawing before the stamp lands. Default 0.15. */
  stamp?: number
}

export interface HenryScrub {
  /** Share of the hero's width the whole turn spreads across (1 = edge to edge). Default 1. */
  range?: number
  /** How quickly the frame catches up with the cursor, 0–1. Default 0.14. */
  ease?: number
  /** Flips the direction. Default false. */
  invert?: boolean
  /** Where the sketch rests: 0 first frame, 1 last, 0.5 facing you. Default 0.5. */
  restAt?: number
}

export interface HenryPlacement {
  /** Where the subject sits across the hero, % of its width. Default 75. */
  x?: number
  /** Which part survives a wide crop, 0 keeps the top. Default 35. */
  y?: number
  /** Where the subject is inside the clip, % of its width. Default 72.3. */
  subjectX?: number
}

export interface HenryStamp extends HenryAsset {
  /** Where the stamp's circle is centred across the clip, %. Default 88. */
  x?: number
  /** Where the stamp's circle is centred down the clip, %. Default 85. */
  y?: number
  /** Width of the whole stamp, % of the clip's width. Default 19. */
  size?: number
  /** Degrees it lands at. Default -10. */
  rotate?: number
}

export interface HenryAvatarHover {
  /** Px each avatar moves apart from its neighbour. Default 12. */
  spread?: number
  /** Px the hovered one rises. Default 4. */
  lift?: number
  /** Scale of the hovered one. Default 1.12. */
  scale?: number
  /** Degrees it tips, alternating. Default 4. */
  tilt?: number
}

export interface HenryCursor {
  /** Screen px per cursor pixel. Default 1.5. */
  pixel?: number
  /** Growth over the buttons. Default 1.25. */
  ctaScale?: number
}

export interface HenryAction {
  label: string
  href: string
  external?: boolean
}

export interface HenryProps {
  /** Section anchor id. Default 'inicio'. */
  id?: string
  /** Greeting typed on load, then docked into the nav. Empty skips the typing. */
  greeting?: string
  /** Small uppercase label above the headline. */
  label?: string
  /** Headline content; use `<br />` and `MarkerHighlight` inside it. */
  headline?: ReactNode
  /** Paragraph under the headline; use `ExperienceBadge` and `SoftBreak` inside it. */
  description?: ReactNode
  /** Primary button. Omit to hide it. */
  primaryAction?: HenryAction
  /** Secondary link with a pen underline. Omit to hide it. */
  secondaryAction?: HenryAction
  /** Availability line next to the avatars. */
  status?: string
  /** Navigation links. */
  nav?: HenryNavItem[]
  /** Round portraits beside the status. */
  avatars?: HenryAvatar[]
  /** Intrinsic size of the portrait files in px (square). Default 160. */
  avatarSize?: number
  /** Pencil sketch background (laptops and wider with a fine pointer). */
  sketch?: HenrySketch
  /** Rubber stamp image and placement, drawn on the sketch. */
  stamp?: HenryStamp
  /** Where the sketch sits in the hero. */
  placement?: HenryPlacement
  /** Cursor scrubbing of the sketch. */
  scrub?: HenryScrub
  /** Avatar hover behaviour. */
  avatarHover?: HenryAvatarHover
  /** Pixel cursor sizing. */
  cursor?: HenryCursor
  /** Enable pixel cursor within the hero section. Default true. */
  enablePixelCursor?: boolean
  /** Entrance timings. */
  timing?: HenryTiming
  /** Strength of the paper texture, 0–1. Default 0.45. */
  grain?: number
  /** Force reduced motion on or off. Defaults to the user's `prefers-reduced-motion` setting. */
  reducedMotion?: boolean
  /** Extra classes for the root element. */
  className?: string
}

/* ---------------------------------------------------------------------------------------------------------------
 * Defaults
 * ------------------------------------------------------------------------------------------------------------- */

const DEFAULT_TIMING = {
  typeStart: 0.3,
  typeSpeed: 0.052,
  typeJitter: 0.035,
  typePause: 0.14,
  typeHold: 0.4,
  dock: 0.9,
  nav: 0.35,
  navStagger: 0.07,
  content: 0.5,
  stagger: 0.12,
  reveal: 0.75,
  rise: 14,
  marker: 0.15,
  markerDraw: 0.95,
  sketch: 0.85,
  sketchFade: 1.1,
  stamp: 0.1
}

const DEFAULT_SCRUB = { range: 1, ease: 0.14, invert: false, restAt: 0.5 }
const DEFAULT_PLACEMENT = { x: 75, y: 38, subjectX: 73 }
const DEFAULT_STAMP = { x: 87, y: 82, size: 17, rotate: -10 }
const DEFAULT_AVATAR_HOVER = { spread: 12, lift: 4, scale: 1.12, tilt: 4 }
const DEFAULT_CURSOR = { pixel: 1.5, ctaScale: 1.25 }
const DEFAULT_SKETCH_SIZE = { width: 1280, height: 720 }

const EASE_OUT = [0.22, 1, 0.36, 1] as const
const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const

const SKETCH_QUERY = '(min-width: 1024px) and (min-aspect-ratio: 4/3)'
const FINE_POINTER = '(hover: hover) and (pointer: fine)'
const CLICKABLE = 'a[href], button, [role="button"], summary, label, input, select, textarea'

// One 1×1 square per pixel for the old-computer cursors
const ARROW = {
  hotspot: [0, 0],
  rows: [
    'X...........',
    'XX..........',
    'XOX.........',
    'XOOX........',
    'XOOOX.......',
    'XOOOOX......',
    'XOOOOOX.....',
    'XOOOOOOX....',
    'XOOOOOOOX...',
    'XOOOOOOOOX..',
    'XOOOOOOOOOX.',
    'XOOOOOOXXXXX',
    'XOOOXOOX....',
    'XOOXXOOX....',
    'XOX..XOOX...',
    'XX...XOOX...',
    'X.....XOOX..',
    '......XOOX..',
    '.......XX...'
  ]
}

const HAND = {
  hotspot: [5, 0],
  rows: [
    '.....XX.........',
    '....XOOX........',
    '....XOOX........',
    '....XOOX........',
    '....XOOX........',
    '....XOOXXX......',
    '....XOOXOOXXX...',
    '....XOOXOOXOOXX.',
    '.XX.XOOXOOXOOXOX',
    'XOOXXOOOOOOOOOOX',
    'XOOOOOOOOOOOOOOX',
    '.XOOOOOOOOOOOOOX',
    '..XOOOOOOOOOOOOX',
    '..XOOOOOOOOOOOX.',
    '...XOOOOOOOOOOX.',
    '...XOOOOOOOOOX..',
    '....XOOOOOOOOX..',
    '....XXXXXXXXXX..'
  ]
}

const draw = ({ rows, hotspot }: { rows: string[]; hotspot: number[] }) => {
  const pixels = (mark: string) =>
    rows.flatMap((row, y) => [...row].map((cell, x) => (cell === mark ? `M${x} ${y}h1v1h-1z` : ''))).join('')

  return {
    width: rows[0]?.length ?? 0,
    height: rows.length,
    hx: hotspot[0] ?? 0,
    hy: hotspot[1] ?? 0,
    ink: pixels('X'),
    fill: pixels('O')
  }
}

const CURSOR_SPRITES = { arrow: draw(ARROW), hand: draw(HAND) }

const cn = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ')

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

// One frame of the clip. A smaller difference resolves to the frame already on screen, so it isn't worth a seek.
const FRAME = 1 / 30

/* ---------------------------------------------------------------------------------------------------------------
 * Shared state
 * ------------------------------------------------------------------------------------------------------------- */

type Resolved = {
  timing: typeof DEFAULT_TIMING
  scrub: typeof DEFAULT_SCRUB
  placement: typeof DEFAULT_PLACEMENT
  stamp: typeof DEFAULT_STAMP
  avatarHover: typeof DEFAULT_AVATAR_HOVER
  cursor: typeof DEFAULT_CURSOR
}

type HenryContextType = {
  cfg: Resolved
  greeting: string
  nav: HenryNavItem[]
  avatars: HenryAvatar[]
  avatarSize: number
  sketch: HenrySketch | undefined
  stampAsset: HenryAsset | undefined
  reduce: boolean
}

const HenryContext = createContext<HenryContextType | null>(null)

const useHenry = () => {
  const context = useContext(HenryContext)

  if (!context) throw new Error('useHenry must be used inside Henry')

  return context
}

// False on the server and the first client render, then the real answer, so the markup hydrates without a mismatch
export const useMediaQuery = (query: string) => {
  return useSyncExternalStore(
    onChange => {
      const list = window.matchMedia(query)

      list.addEventListener('change', onChange)

      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => false
  )
}

// A callback that always calls the latest function without re-running the effects that use it
const useLatest = <T extends (...args: never[]) => unknown>(fn: T) => {
  const ref = useRef(fn)

  useEffect(() => {
    ref.current = fn
  })

  return ref
}

/* ---------------------------------------------------------------------------------------------------------------
 * Inline art (exported for consistent notebook motif propagation across the entire page)
 * ------------------------------------------------------------------------------------------------------------- */

export const PenUnderline = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 120 10' preserveAspectRatio='none' aria-hidden {...props}>
      <path
        d='M2 5.5 C 30 3.2, 70 3.4, 118 4.6'
        pathLength={1}
        fill='none'
        stroke='currentColor'
        strokeWidth='1.4'
        strokeLinecap='round'
      />
      <path
        d='M8 8.2 C 40 6.8, 80 7, 112 7.6'
        pathLength={1}
        fill='none'
        stroke='currentColor'
        strokeWidth='1'
        strokeLinecap='round'
        opacity='0.7'
      />
    </svg>
  )
}

const AvatarPlaceholder = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 40 40' aria-hidden {...props}>
      <circle cx='20' cy='16' r='6.5' fill='none' stroke='currentColor' strokeWidth='1.2' />
      <path d='M8.5 35 C 10 27, 30 27, 31.5 35' fill='none' stroke='currentColor' strokeWidth='1.2' />
    </svg>
  )
}

export const MarkerStroke = (props: SVGProps<SVGSVGElement>) => {
  const filterId = `nb-ink${useId().replace(/[^\w-]/g, '')}`

  return (
    <svg viewBox='0 0 300 60' preserveAspectRatio='none' aria-hidden {...props}>
      <defs>
        <filter id={filterId} x='-3%' y='-15%' width='106%' height='130%' colorInterpolationFilters='sRGB'>
          <feTurbulence type='fractalNoise' baseFrequency='0.004 0.35' numOctaves={2} seed={4} result='streaks' />
          <feColorMatrix
            in='streaks'
            type='matrix'
            values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.9 1.4'
            result='grain'
          />
          <feComposite in='SourceGraphic' in2='grain' operator='in' result='inked' />
          <feTurbulence type='fractalNoise' baseFrequency='0.04 0.08' numOctaves={2} seed={9} result='wobble' />
          <feDisplacementMap in='inked' in2='wobble' scale={4} xChannelSelector='R' yChannelSelector='G' />
        </filter>
      </defs>
      <path
        d='M14 5 C 90 3, 200 2, 297 4 L 289 56 C 190 58, 90 58, 3 56 Z'
        fill='currentColor'
        filter={`url(#${filterId})`}
      />
    </svg>
  )
}

type PixelCursorArtProps = ComponentProps<typeof m.svg> & {
  sprite: keyof typeof CURSOR_SPRITES
  pixel: number
}

const PixelCursorArt = ({ sprite, pixel, ...props }: PixelCursorArtProps) => {
  const art = CURSOR_SPRITES[sprite]

  return (
    <m.svg
      viewBox={`0 0 ${art.width} ${art.height}`}
      width={art.width * pixel}
      height={art.height * pixel}
      shapeRendering='crispEdges'
      aria-hidden
      {...props}
    >
      <path d={art.ink} fill='currentColor' />
      <path d={art.fill} fill='white' />
    </m.svg>
  )
}

/* ---------------------------------------------------------------------------------------------------------------
 * Exported helpers for the headline and description (reusable across all notebook sections)
 * ------------------------------------------------------------------------------------------------------------- */

/** A highlighter pen dragged across the word, drawn once the heading has landed. */
export const MarkerHighlight = ({ children, staticDraw = false }: { children: ReactNode; staticDraw?: boolean }) => {
  return (
    <span className='relative isolate inline-block'>
      <span aria-hidden className={staticDraw ? 'nb-marker-static' : 'nb-marker'}>
        <MarkerStroke className='block size-full overflow-visible' />
      </span>

      {children}
    </span>
  )
}

/** A line break that only applies on extra-large screens. */
export const SoftBreak = () => <br className='hidden xl:inline' />

/** Holds its children together so a trailing comma never starts a line. */
export const NoWrap = ({ children }: { children: ReactNode }) => <span className='whitespace-nowrap'>{children}</span>

// Px kept clear of the screen edge
const EDGE = 12

const ExperiencePopup = ({ item }: { item: HenryExperience }) => {
  const cardRef = useRef<HTMLSpanElement>(null)

  // Centred over the badge, unless that would run off the screen: then it is nudged in and its point shifted back
  useLayoutEffect(() => {
    const card = cardRef.current

    if (!card) return

    const box = card.getBoundingClientRect()
    const shift = Math.max(0, EDGE - box.left) - Math.max(0, box.right - (window.innerWidth - EDGE))

    card.style.setProperty('--nb-pop-shift', `${shift}px`)
  }, [])

  return (
    <m.span
      ref={cardRef}
      aria-hidden
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4, transition: { duration: 0.18 } }}
      transition={{ duration: 0.32, ease: EASE_OUT }}
      className='nb-pop font-nb-mono'
    >
      <span className='nb-pop-head'>
        <span className={cn('nb-tag-dot', item.dot)} />
        {item.label}
      </span>
      <span className='nb-pop-line'>
        <span className='nb-pop-role'>{item.role}</span>
        <span className='nb-pop-period'>{item.period}</span>
      </span>
      <span className='nb-pop-caret' />
    </m.span>
  )
}

/** A small document label inside the description. Hover or focus shows its card; a tap does on touch. */
export const ExperienceBadge = ({ item }: { item: HenryExperience }) => {
  const [open, setOpen] = useState(false)

  const wrapRef = useRef<HTMLSpanElement>(null)
  const pointerType = useRef('mouse')

  const descriptionId = useId()

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const handleButtonPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    pointerType.current = event.pointerType
  }

  const handlePointerEnter = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === 'mouse') setOpen(true)
  }

  const handlePointerLeave = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === 'mouse') setOpen(false)
  }

  const handleClick = () => {
    if (pointerType.current !== 'mouse') setOpen(prev => !prev)
  }

  return (
    <span ref={wrapRef} className='relative inline-block'>
      <button
        type='button'
        aria-describedby={descriptionId}
        onPointerDown={handleButtonPointerDown}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={handleClick}
        className={cn('nb-tag', item.chip)}
      >
        <span aria-hidden className={cn('nb-tag-dot', item.dot)} />
        {item.label}
      </button>

      {/* What the card says, for screen readers; always present, unlike the card. */}
      <span id={descriptionId} className='sr-only'>
        {item.role}, {item.period}
      </span>

      <AnimatePresence>{open && <ExperiencePopup item={item} />}</AnimatePresence>
    </span>
  )
}

/** Retro pixel cursor bound to any container ref (used page-wide on desktop fine pointers). */
export const NotebookPixelCursor = ({
  areaRef,
  pixel = DEFAULT_CURSOR.pixel,
  ctaScale = DEFAULT_CURSOR.ctaScale
}: {
  areaRef: RefObject<HTMLElement | null>
  pixel?: number
  ctaScale?: number
}) => {
  const [inside, setInside] = useState(false)
  const [overLink, setOverLink] = useState(false)
  const [overCta, setOverCta] = useState(false)
  const [pressed, setPressed] = useState(false)

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)

  const spriteName = overLink ? 'hand' : 'arrow'
  const sprite = CURSOR_SPRITES[spriteName]
  const scale = pressed ? 0.9 : overCta ? ctaScale : 1

  const hotspotStyle = {
    marginLeft: -sprite.hx * pixel,
    marginTop: -sprite.hy * pixel,
    transformOrigin: `${sprite.hx * pixel}px ${sprite.hy * pixel}px`
  }

  useEffect(() => {
    const area = areaRef.current

    if (!area) return

    const handlePointerMove = (event: PointerEvent) => {
      x.set(event.clientX)
      y.set(event.clientY)

      const target = event.target as Element | null

      setOverLink(Boolean(target?.closest(CLICKABLE)))
      setOverCta(Boolean(target?.closest('[data-cursor="cta"]')))
      setInside(true)
    }

    const handlePointerLeave = () => setInside(false)
    const handlePointerDown = () => setPressed(true)
    const handlePointerUp = () => setPressed(false)

    area.addEventListener('pointermove', handlePointerMove)
    area.addEventListener('pointerleave', handlePointerLeave)
    area.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('pointerup', handlePointerUp)

    return () => {
      area.removeEventListener('pointermove', handlePointerMove)
      area.removeEventListener('pointerleave', handlePointerLeave)
      area.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('pointerup', handlePointerUp)
    }
  }, [areaRef, x, y])

  return (
    <LazyMotion features={domMax}>
      <m.div aria-hidden style={{ x, y }} className='nb-cursor'>
        <PixelCursorArt
          sprite={spriteName}
          pixel={pixel}
          animate={{ scale, opacity: inside ? 1 : 0 }}
          transition={{ type: 'spring', stiffness: 520, damping: 32, opacity: { duration: 0.12 } }}
          style={hotspotStyle}
          className='nb-cursor-art text-nb-ink'
        />
      </m.div>
    </LazyMotion>
  )
}

/* ---------------------------------------------------------------------------------------------------------------
 * Parts of the hero
 * ------------------------------------------------------------------------------------------------------------- */

const AvatarStack = () => {
  const { avatars, avatarSize, cfg } = useHenry()
  const AVATAR_HOVER = cfg.avatarHover
  const middle = (avatars.length - 1) / 2

  const [spread, setSpread] = useState(false)
  const [active, setActive] = useState<number | null>(null)

  return (
    <span
      onPointerEnter={() => setSpread(true)}
      onPointerLeave={() => {
        setSpread(false)
        setActive(null)
      }}
      className='flex items-center shrink-0'
    >
      {avatars.map((avatar, index) => {
        const lifted = active === index

        return (
          <m.span
            key={index}
            onPointerEnter={() => setActive(index)}
            onPointerLeave={() => setActive(current => (current === index ? null : current))}
            animate={{
              x: spread ? (index - middle) * AVATAR_HOVER.spread : 0,
              y: lifted ? -AVATAR_HOVER.lift : 0,
              scale: lifted ? AVATAR_HOVER.scale : 1,
              rotate: lifted ? (index % 2 ? AVATAR_HOVER.tilt : -AVATAR_HOVER.tilt) : 0
            }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            style={{ zIndex: lifted ? 10 : undefined }}
            className='nb-avatar'
          >
            {avatar.src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatar.src}
                alt={avatar.alt ?? ''}
                width={avatarSize}
                height={avatarSize}
                loading='lazy'
                decoding='async'
                referrerPolicy='no-referrer'
                className='absolute inset-0 size-full object-cover'
              />
            ) : (
              <AvatarPlaceholder className='size-full' />
            )}
          </m.span>
        )
      })}
    </span>
  )
}

const TypedGreeting = ({ onDone }: { onDone: () => void }) => {
  const { greeting, cfg } = useHenry()
  const TIMING = cfg.timing
  const [count, setCount] = useState(0)
  const finish = useLatest(onDone)

  useEffect(() => {
    const text = greeting
    let timer = 0

    const type = (next: number) => {
      setCount(next)

      if (next === text.length) {
        timer = window.setTimeout(() => finish.current(), TIMING.typeHold * 1000)

        return
      }

      // Irregular gaps, and a breath after punctuation, read as a hand typing
      const pause = /[,.]/.test(text[next - 1] ?? '') ? TIMING.typePause : 0
      const delay = TIMING.typeSpeed + Math.random() * TIMING.typeJitter + pause

      timer = window.setTimeout(() => type(next + 1), delay * 1000)
    }

    timer = window.setTimeout(() => type(1), TIMING.typeStart * 1000)

    return () => clearTimeout(timer)
  }, [greeting, TIMING, finish])

  return (
    <m.span layoutId='nb-greeting' aria-hidden className='nb-greeting nb-greeting-intro'>
      <span className='invisible'>{greeting}</span>
      <span className='absolute inset-0'>
        {greeting.slice(0, count)}
        <span className='nb-caret' />
      </span>
    </m.span>
  )
}

const Navbar = ({ docked }: { docked: boolean }) => {
  const { greeting, nav, cfg } = useHenry()
  const TIMING = cfg.timing
  const listRef = useRef<HTMLUListElement>(null)

  // The letters in brackets are real shortcuts
  useEffect(() => {
    if (!docked) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return
      if ((event.target as Element | null)?.closest('input, textarea, select, [contenteditable="true"]')) return

      listRef.current?.querySelector<HTMLAnchorElement>(`[data-key="${event.key.toLowerCase()}"]`)?.click()
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [docked])

  return (
    <header className='nb-nav nb-gutter relative z-20'>
      <div className='nb-nav-row flex flex-wrap items-center justify-between gap-x-6 gap-y-2'>
        <span className='min-w-0'>
          {docked && greeting && (
            <m.span
              layoutId='nb-greeting'
              transition={{ layout: { duration: TIMING.dock, ease: EASE_IN_OUT } }}
              className='nb-greeting inline-block font-bold tracking-tight'
            >
              {greeting}
            </m.span>
          )}
        </span>

        <m.nav
          aria-label='Navegación principal'
          initial='hidden'
          animate={docked ? 'shown' : 'hidden'}
          variants={{ shown: { transition: { delayChildren: TIMING.nav, staggerChildren: TIMING.navStagger } } }}
          className='max-w-full overflow-x-auto no-scrollbar'
        >
          <ul ref={listRef} className='flex items-center gap-4 sm:gap-6 lg:gap-7'>
            {nav.map(link => (
              <m.li
                key={link.key}
                className='shrink-0'
                variants={{
                  hidden: { opacity: 0, y: -6 },
                  shown: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE_OUT } }
                }}
              >
                <a
                  href={link.href}
                  data-key={link.key}
                  aria-keyshortcuts={link.key}
                  aria-current={link.current ? 'page' : undefined}
                  className='nb-nav-link whitespace-nowrap'
                >
                  {link.label}
                  <span aria-hidden className='nb-key hidden md:inline'>
                    [{link.key.toUpperCase()}]
                  </span>
                </a>
              </m.li>
            ))}
          </ul>
        </m.nav>
      </div>

      <m.div
        aria-hidden
        initial={{ scaleX: 0 }}
        animate={docked ? { scaleX: 1 } : undefined}
        transition={{ delay: TIMING.nav, duration: 1.1, ease: EASE_OUT }}
        className='nb-rule'
      />
    </header>
  )
}

type HeroContentProps = {
  greetingNode: ReactNode
  label: string
  headline: ReactNode
  description: ReactNode
  status: string
  primaryAction?: HenryAction
  secondaryAction?: HenryAction
}

// Each line's place in the entrance order. The entrance itself is CSS, so lines are hidden from the first paint
const order = (index: number) => ({ '--nb-i': index }) as CSSProperties

const HeroContent = ({ greetingNode, label, headline, description, status, primaryAction, secondaryAction }: HeroContentProps) => {
  return (
    <div className='nb-body nb-gutter relative z-10 flex flex-1 items-center'>
      <div className='relative w-full lg:w-[58%] xl:w-[55%]'>
        {greetingNode}

        {label && (
          <p className='nb-label nb-enter text-nb-label uppercase' style={order(0)}>
            {label}
          </p>
        )}

        {headline && (
          <h1 className='nb-title nb-enter text-nb-ink font-bold text-balance' style={order(1)}>
            {headline}
          </h1>
        )}

        {description && (
          <p className='nb-lede nb-enter text-nb-muted' style={order(2)}>
            {description}
          </p>
        )}

        {(primaryAction || secondaryAction) && (
          <div className='nb-actions nb-enter flex flex-wrap items-center gap-x-8 sm:gap-x-10 gap-y-4' style={order(3)}>
            {primaryAction && (
              <a
                href={primaryAction.href}
                target={primaryAction.external ? '_blank' : undefined}
                rel={primaryAction.external ? 'noopener noreferrer' : undefined}
                data-cursor='cta'
                className='nb-button whitespace-nowrap'
              >
                {primaryAction.label}
                <span aria-hidden className='nb-button-arrow'>
                  ↗
                </span>
              </a>
            )}
            {secondaryAction && (
              <a
                href={secondaryAction.href}
                target={secondaryAction.external ? '_blank' : undefined}
                rel={secondaryAction.external ? 'noopener noreferrer' : undefined}
                data-cursor='cta'
                className='nb-link text-nb-ink whitespace-nowrap'
              >
                {secondaryAction.label}
                <PenUnderline className='nb-underline' />
              </a>
            )}
          </div>
        )}

        {status && (
          <div className='nb-status nb-enter flex flex-wrap items-center gap-4 sm:gap-5' style={order(4)}>
            <AvatarStack />
            <span aria-hidden className='bg-nb-rule hidden sm:inline-block h-7 w-px' />
            <p className='text-nb-muted flex items-center gap-3 text-xs sm:text-sm'>
              <span aria-hidden className='nb-live' />
              <span>{status}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

const StampBadge = ({ show, settled }: { show: boolean; settled: boolean }) => {
  const { stampAsset, cfg } = useHenry()
  const STAMP = cfg.stamp
  const TIMING = cfg.timing

  if (!stampAsset) return null

  return (
    <m.div
      initial={settled ? false : { opacity: 0, scale: 0.8, rotate: STAMP.rotate - 8 }}
      animate={show ? { opacity: 0.92, scale: settled ? 1 : [0.8, 1.04, 1], rotate: STAMP.rotate } : undefined}
      transition={{
        delay: TIMING.stamp,
        duration: 0.55,
        ease: 'easeOut',
        opacity: { delay: TIMING.stamp, duration: 0.25 }
      }}
      className='nb-stamp'
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={stampAsset.src}
        alt=''
        width={stampAsset.width}
        height={stampAsset.height}
        loading='lazy'
        decoding='async'
        referrerPolicy='no-referrer'
        className='absolute inset-0 size-full object-contain'
      />
    </m.div>
  )
}

type SketchProps = {
  sectionRef: RefObject<HTMLElement | null>
  started: boolean
  introDone: boolean
  onIntroDone: () => void
}

const SketchVideo = ({ sectionRef, started, introDone, onIntroDone }: SketchProps) => {
  const { sketch, cfg, reduce } = useHenry()
  const TIMING = cfg.timing
  const SCRUB = cfg.scrub

  const [cameBack] = useState(introDone)
  const [stamped, setStamped] = useState(cameBack)

  const videoRef = useRef<HTMLVideoElement>(null)
  const introPlayed = useRef(cameBack)

  const scrub = useRef({ target: 0, smooth: 0, seeking: false, guard: 0, frame: 0 })

  const finePointer = useMediaQuery(FINE_POINTER)
  const onScreen = useInView(sectionRef, { amount: 0.15 })

  const opacity = useMotionValue(cameBack ? 1 : 0)

  const hasVideo = Boolean(sketch?.src)
  const onIntroDoneRef = useLatest(onIntroDone)

  const playIntro = useLatest(() => {
    if (introPlayed.current) return
    introPlayed.current = true

    animate(opacity, 1, { delay: TIMING.sketch, duration: TIMING.sketchFade, ease: EASE_OUT }).then(() => {
      setStamped(true)
      onIntroDoneRef.current()
    })
  })

  useEffect(() => {
    const video = videoRef.current

    if (!started) return

    if (!video) {
      playIntro.current()

      return
    }

    if (video.readyState >= 2) {
      playIntro.current()

      return
    }

    const run = () => playIntro.current()
    const events = ['loadeddata', 'canplay', 'seeked'] as const

    events.forEach(name => video.addEventListener(name, run, { once: true }))

    return () => events.forEach(name => video.removeEventListener(name, run))
  }, [started, playIntro])

  useEffect(() => {
    const video = videoRef.current

    if (!video) return

    const park = () => {
      const time = SCRUB.restAt * video.duration

      Object.assign(scrub.current, { target: time, smooth: time })
      video.currentTime = time
    }

    if (video.readyState >= 1) park()
    else video.addEventListener('loadedmetadata', park, { once: true })

    return () => video.removeEventListener('loadedmetadata', park)
  }, [SCRUB.restAt])

  useEffect(() => {
    const section = sectionRef.current
    const video = videoRef.current

    if (!section || !video || reduce || !finePointer || !onScreen) return

    const s = scrub.current

    const release = () => {
      s.seeking = false
      clearTimeout(s.guard)
    }

    const tick = () => {
      s.smooth += (s.target - s.smooth) * SCRUB.ease

      if (!s.seeking && Math.abs(video.currentTime - s.smooth) > FRAME) {
        s.seeking = true
        s.guard = window.setTimeout(release, 400)
        video.currentTime = s.smooth
      }

      s.frame = s.seeking || Math.abs(s.target - s.smooth) > FRAME / 4 ? requestAnimationFrame(tick) : 0
    }

    const aim = (amount: number) => {
      if (!video.duration) return

      s.target = clamp(amount, 0, 1) * (video.duration - FRAME / 2)
      if (!s.frame) s.frame = requestAnimationFrame(tick)
    }

    const handlePointerMove = (event: PointerEvent) => {
      const box = section.getBoundingClientRect()
      const amount = clamp(((event.clientX - box.left) / box.width - 0.5) / SCRUB.range + 0.5, 0, 1)

      aim(SCRUB.invert ? 1 - amount : amount)
    }

    const handlePointerRest = () => aim(SCRUB.restAt)

    const root = document.documentElement

    video.addEventListener('seeked', release)
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    root.addEventListener('pointerleave', handlePointerRest)
    window.addEventListener('blur', handlePointerRest)

    return () => {
      video.removeEventListener('seeked', release)
      window.removeEventListener('pointermove', handlePointerMove)
      root.removeEventListener('pointerleave', handlePointerRest)
      window.removeEventListener('blur', handlePointerRest)
      cancelAnimationFrame(s.frame)
      s.frame = 0
      release()
    }
  }, [sectionRef, reduce, finePointer, onScreen, SCRUB.ease, SCRUB.range, SCRUB.invert, SCRUB.restAt])

  const width = sketch?.width ?? DEFAULT_SKETCH_SIZE.width
  const height = sketch?.height ?? DEFAULT_SKETCH_SIZE.height

  return (
    <div aria-hidden className='nb-sketch-frame'>
      <div className='nb-sketch'>
        {hasVideo ? (
          <m.video
            ref={videoRef}
            src={sketch?.src}
            poster={sketch?.poster}
            width={width}
            height={height}
            muted
            playsInline
            preload='auto'
            disablePictureInPicture
            style={{ opacity }}
          />
        ) : (
          sketch?.poster && (
            <m.img
              src={sketch.poster}
              alt=''
              width={width}
              height={height}
              decoding='async'
              referrerPolicy='no-referrer'
              style={{ opacity }}
              className='mix-blend-multiply object-cover'
            />
          )
        )}
        <StampBadge show={stamped} settled={cameBack} />
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------------------------------------------------------
 * Hero
 * ------------------------------------------------------------------------------------------------------------- */

export function Henry({
  id = 'inicio',
  greeting = '',
  label = '',
  headline,
  description,
  primaryAction,
  secondaryAction,
  status = '',
  nav = [],
  avatars = [],
  avatarSize = 160,
  sketch,
  stamp,
  placement,
  scrub,
  avatarHover,
  cursor,
  enablePixelCursor = true,
  timing,
  grain = 0.45,
  reducedMotion,
  className
}: HenryProps) {
  const [typed, setTyped] = useState(false)
  const [sketchIntroDone, setSketchIntroDone] = useState(false)

  const sectionRef = useRef<HTMLElement>(null)

  const showSketch = useMediaQuery(SKETCH_QUERY)
  const finePointer = useMediaQuery(FINE_POINTER)

  const systemReduce = useMediaQuery('(prefers-reduced-motion: reduce)')
  const reduce = reducedMotion ?? systemReduce

  const cfg = useMemo<Resolved>(
    () => ({
      timing: { ...DEFAULT_TIMING, ...timing },
      scrub: { ...DEFAULT_SCRUB, ...scrub },
      placement: { ...DEFAULT_PLACEMENT, ...placement },
      stamp: {
        ...DEFAULT_STAMP,
        x: stamp?.x ?? DEFAULT_STAMP.x,
        y: stamp?.y ?? DEFAULT_STAMP.y,
        size: stamp?.size ?? DEFAULT_STAMP.size,
        rotate: stamp?.rotate ?? DEFAULT_STAMP.rotate
      },
      avatarHover: { ...DEFAULT_AVATAR_HOVER, ...avatarHover },
      cursor: { ...DEFAULT_CURSOR, ...cursor }
    }),
    [timing, scrub, placement, stamp, avatarHover, cursor]
  )

  const context = useMemo(
    () => ({
      cfg,
      greeting,
      nav,
      avatars,
      avatarSize,
      sketch,
      stampAsset: stamp ? { src: stamp.src, width: stamp.width, height: stamp.height } : undefined,
      reduce
    }),
    [cfg, greeting, nav, avatars, avatarSize, sketch, stamp, reduce]
  )

  const docked = typed || reduce || !greeting

  const dialVars = {
    '--nb-grain': grain,
    '--nb-sketch-x': cfg.placement.x,
    '--nb-sketch-y': cfg.placement.y,
    '--nb-subject-x': cfg.placement.subjectX,
    '--nb-stamp-x': cfg.stamp.x,
    '--nb-stamp-y': cfg.stamp.y,
    '--nb-stamp-size': cfg.stamp.size,
    '--nb-ease': `cubic-bezier(${EASE_OUT.join(', ')})`,
    '--nb-rise': `${cfg.timing.rise}px`,
    '--nb-content': `${cfg.timing.content}s`,
    '--nb-stagger': `${cfg.timing.stagger}s`,
    '--nb-reveal': `${cfg.timing.reveal}s`,
    '--nb-marker-pause': `${cfg.timing.marker}s`,
    '--nb-marker-draw': `${cfg.timing.markerDraw}s`
  } as CSSProperties

  return (
    <HenryContext.Provider value={context}>
      <div
        data-slot='henry'
        className={cn('nb-root font-nb-mono text-nb-ink w-full antialiased', className)}
      >
        <MotionConfig reducedMotion={reducedMotion === undefined ? 'user' : reducedMotion ? 'always' : 'never'}>
          <LazyMotion features={domMax}>
            <section
              id={id}
              ref={sectionRef}
              aria-label='Presentación del taller'
              style={dialVars}
              data-docked={docked ? '' : undefined}
              data-pixel-cursor={enablePixelCursor && finePointer ? '' : undefined}
              className='nb-paper relative isolate flex min-h-dvh w-full flex-col overflow-clip lg:h-dvh lg:min-h-160'
            >
              {showSketch && (
                <SketchVideo
                  sectionRef={sectionRef}
                  started={docked}
                  introDone={sketchIntroDone}
                  onIntroDone={() => setSketchIntroDone(true)}
                />
              )}

              <LayoutGroup>
                <Navbar docked={docked} />
                <HeroContent
                  greetingNode={!docked && <TypedGreeting onDone={() => setTyped(true)} />}
                  label={label}
                  headline={headline}
                  description={description}
                  status={status}
                  primaryAction={primaryAction}
                  secondaryAction={secondaryAction}
                />
              </LayoutGroup>

              {enablePixelCursor && finePointer && (
                <NotebookPixelCursor
                  areaRef={sectionRef}
                  pixel={cfg.cursor.pixel}
                  ctaScale={cfg.cursor.ctaScale}
                />
              )}
            </section>
          </LazyMotion>
        </MotionConfig>
      </div>
    </HenryContext.Provider>
  )
}

export default Henry
