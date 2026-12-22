'use client'

import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
  type SVGProps,
} from 'react'
import {
  animate,
  AnimatePresence,
  domAnimation,
  LazyMotion,
  m,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react'
import type { MotionStyle } from 'motion/react'
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
} from 'lucide-react'
import { cn } from '../../lib/utils'
import { ThemeControls } from '../ThemeControls'

/* ------------------------------------------------------------------ */
/*  Public types                                                       */
/* ------------------------------------------------------------------ */

export interface EliasNavItem {
  label: string
  href: string
}

export type EliasCoverArt = 'sunrise' | 'lamp' | 'path' | 'days'

export interface EliasBook {
  /** Short caption under the book, for example "Kotlin · 34 stars". */
  label: string
  title: string
  /** Cover title split into lines. */
  coverLines: string[]
  art: EliasCoverArt
  chapter: string
  chapterTitle: string
  text: string
  /** Where the arrow under the book points. */
  href?: string
}

export interface EliasSocialLink {
  label: string
  href: string
}

export interface EliasProps {
  brand?: { name: string; href: string }
  navLinks?: { left: EliasNavItem[]; right: EliasNavItem[] }
  navCta?: { label: string; href: string }
  name?: { first: string; last: string; full?: string }
  intro?: { roles: string[]; headline: string[]; description: string }
  portrait?: { src: string; alt: string; width: number; height: number }
  books?: EliasBook[]
  bookCard?: { href: string; open: string; close: string }
  socialLinks?: EliasSocialLink[]
  reducedMotion?: boolean
  className?: string
}

/* ------------------------------------------------------------------ */
/*  Defaults                                                           */
/* ------------------------------------------------------------------ */

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1]

const DELAYS = {
  nav: 0,
  first: 0.1,
  last: 0.25,
  portrait: 0.4,
  book: 0.6,
  intro: 0.8,
  socials: 1.15,
} as const

const LETTER_STAGGER = 0.055

const BOOK = {
  tilt: 14,
  open: 34,
  cycle: 3,
} as const

const REST = { rotateY: -24, rotateX: 6 } as const

const MEDIA = {
  finePointer: '(hover: hover) and (pointer: fine)',
  composition: '(min-width: 1024px) and (min-aspect-ratio: 5 / 4)',
  reducedMotion: '(prefers-reduced-motion: reduce)',
} as const

const DEPTH = { first: 6, last: 9, portrait: 14 } as const
const SPOTLIGHT = { radius: 145, readyAfter: 2.1 } as const
const CURSOR = { dot: 10, ring: 44, disc: 72, readLabel: 'Click' } as const

// Slow and heavy, so the layers ease after the cursor instead of tracking it
const DEPTH_SPRING = { stiffness: 50, damping: 18, mass: 0.9 }
// Quick but soft, so the spotlight glides with the cursor rather than snapping to it
const SPOT_SPRING = { stiffness: 380, damping: 36, mass: 0.6 }
// The ring trails the dot a little, so the pair reads as ink and the light it throws
const TRAIL_SPRING = { stiffness: 420, damping: 34, mass: 0.5 }

const DEFAULT_BRAND = { name: 'Navis', href: '#top' }
const DEFAULT_NAV_LINKS: { left: EliasNavItem[]; right: EliasNavItem[] } = { left: [], right: [] }
const DEFAULT_NAME = { first: 'Muhammad', last: 'Navis' }
const DEFAULT_INTRO = { roles: [], headline: [], description: '' }
const DEFAULT_BOOK_CARD = { href: '#projects', open: 'Open repository', close: 'Close repository' }

/* ------------------------------------------------------------------ */
/*  Context                                                            */
/* ------------------------------------------------------------------ */

interface EliasContextValue {
  BRAND: { name: string; href: string }
  NAV_LINKS: { left: EliasNavItem[]; right: EliasNavItem[] }
  NAV_CTA: { label: string; href: string } | null
  NAME: { first: string; last: string; full: string }
  INTRO: { roles: string[]; headline: string[]; description: string }
  PORTRAIT: { src: string; alt: string; width: number; height: number } | null
  BOOKS: EliasBook[]
  BOOK_CARD: { href: string; open: string; close: string }
  SOCIAL_LINKS: EliasSocialLink[]
  REDUCED: boolean | undefined
}

const EliasContext = createContext<EliasContextValue | null>(null)
const OnScreenContext = createContext(true)

function useElias() {
  const value = useContext(EliasContext)
  if (!value) throw new Error('Elias components must be rendered inside <Elias>.')
  return value
}

function useReduce() {
  const { REDUCED } = useElias()
  const prefers = useReducedMotion()
  return REDUCED ?? Boolean(prefers)
}

/* ------------------------------------------------------------------ */
/*  Hooks and helpers                                                  */
/* ------------------------------------------------------------------ */

function useMediaQuery(query: string) {
  return useSyncExternalStore(
    useCallback(
      (onChange: () => void) => {
        const mql = window.matchMedia(query)
        mql.addEventListener('change', onChange)
        return () => mql.removeEventListener('change', onChange)
      },
      [query],
    ),
    useCallback(() => window.matchMedia(query).matches, [query]),
    () => false,
  )
}

function reveal(reduceMotion: boolean, delay: number, duration = 1) {
  return reduceMotion ? { duration: 0 } : { delay, duration, ease: EASE }
}

function useActiveSection(hrefs: string[]) {
  const [active, setActive] = useState('')
  const key = hrefs.join('|')

  useEffect(() => {
    const list = key ? key.split('|') : []
    const sections = list
      .filter((href) => href.startsWith('#'))
      .map((href) => document.getElementById(href.slice(1)))
      .filter((el): el is HTMLElement => Boolean(el))
    if (!sections.length || typeof IntersectionObserver === 'undefined') return

    const visible = new Map<string, number>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.set(entry.target.id, entry.boundingClientRect.top)
          else visible.delete(entry.target.id)
        }
        const top = [...visible.entries()].sort((a, b) => a[1] - b[1])[0]
        setActive(top ? `#${top[0]}` : '')
      },
      { rootMargin: '-35% 0px -55% 0px' },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [key])

  return active
}

/* ------------------------------------------------------------------ */
/*  Ink cursor and duotone filters                                      */
/* ------------------------------------------------------------------ */

type CursorMode = 'dot' | 'link' | 'read'

function modeFor(target: EventTarget | null): CursorMode {
  if (!(target instanceof Element)) return 'dot'
  if (target.closest('.ea-book-frame')) return 'read'
  if (target.closest('a, button')) return 'link'
  return 'dot'
}

/**
 * The ink filters. Duotone maps the portrait onto the active theme's page, ink and accent colours;
 * outline keeps only a 2px band inside the letters so the twin name reads as an editor's proof.
 */
function AuthorInkFilters() {
  return (
    <svg className='ea-ink-filters' width='0' height='0' aria-hidden='true' focusable='false'>
      <filter id='ea-ink-duotone' colorInterpolationFilters='sRGB'>
        <feColorMatrix
          in='SourceGraphic'
          type='matrix'
          values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.2126 0.7152 0.0722 0 0'
          result='ea-lum'
        />
        <feFlood className='ea-ink-duotone-hi' result='ea-hi' />
        <feComposite in='ea-hi' in2='ea-lum' operator='in' result='ea-hi-lum' />
        <feFlood className='ea-ink-duotone-lo' result='ea-lo' />
        <feComposite in='ea-hi-lum' in2='ea-lo' operator='over' result='ea-duo' />
        <feComposite in='ea-duo' in2='SourceAlpha' operator='in' />
      </filter>
      <filter id='ea-ink-outline'>
        <feMorphology in='SourceAlpha' operator='erode' radius='2' result='ea-inside' />
        <feComposite in='SourceGraphic' in2='ea-inside' operator='out' />
      </filter>
    </svg>
  )
}

/**
 * The hero's cursor: an ink dot rimmed in the page colour, opening into a ring over links and a
 * solid disc labelled "Click" over the book.
 */
function InkCursor() {
  const [mode, setMode] = useState<CursorMode>('dot')
  const rootRef = useRef<HTMLDivElement>(null)
  const modeRef = useRef<CursorMode>('dot')
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const visible = useMotionValue(0)
  const trailX = useSpring(x, TRAIL_SPRING)
  const trailY = useSpring(y, TRAIL_SPRING)

  useEffect(() => {
    const hero = rootRef.current?.parentElement
    if (!hero) return

    const handleMove = (event: PointerEvent) => {
      const rect = hero.getBoundingClientRect()
      const next = modeFor(event.target)
      x.set(event.clientX - rect.left)
      y.set(event.clientY - rect.top)
      visible.set(1)
      if (next !== modeRef.current) {
        modeRef.current = next
        setMode(next)
      }
    }
    const handleLeave = () => visible.set(0)

    hero.addEventListener('pointermove', handleMove, { passive: true })
    hero.addEventListener('pointerleave', handleLeave)
    return () => {
      hero.removeEventListener('pointermove', handleMove)
      hero.removeEventListener('pointerleave', handleLeave)
    }
  }, [x, y, visible])

  return (
    <div ref={rootRef} aria-hidden='true' className='ea-cursor'>
      <m.div className='absolute top-0 left-0' style={{ x: trailX, y: trailY, opacity: visible }}>
        <m.div
          className='ea-cursor-ring absolute rounded-full'
          style={{ width: CURSOR.ring, height: CURSOR.ring, left: -CURSOR.ring / 2, top: -CURSOR.ring / 2 }}
          initial={{ transform: 'scale(0.2)', opacity: 0 }}
          animate={mode === 'link' ? { transform: 'scale(1)', opacity: 1 } : { transform: 'scale(0.2)', opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
        />
        <m.div
          className='ea-cursor-disc absolute grid place-items-center rounded-full'
          style={{ width: CURSOR.disc, height: CURSOR.disc, left: -CURSOR.disc / 2, top: -CURSOR.disc / 2 }}
          initial={{ transform: 'scale(0)', opacity: 0 }}
          animate={mode === 'read' ? { transform: 'scale(1)', opacity: 1 } : { transform: 'scale(0)', opacity: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          {CURSOR.readLabel}
        </m.div>
      </m.div>

      <m.div className='absolute top-0 left-0' style={{ x, y, opacity: visible }}>
        <m.div
          className='ea-cursor-dot absolute rounded-full'
          style={{ width: CURSOR.dot, height: CURSOR.dot, left: -CURSOR.dot / 2, top: -CURSOR.dot / 2 }}
          animate={{ transform: mode === 'dot' ? 'scale(1)' : mode === 'link' ? 'scale(0.5)' : 'scale(0)' }}
          transition={{ duration: 0.3, ease: EASE }}
        />
      </m.div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Cover art                                                          */
/* ------------------------------------------------------------------ */

function AuthorCoverDays() {
  return (
    <g>
      <rect x='20' y='58' width='44' height='5' rx='2.5' fill='var(--ea-cover-type)' opacity='.5' />
      {Array.from({ length: 20 }, (_, i) => {
        const marked = i === 12
        return (
          <circle
            key={i}
            cx={20 + (i % 5) * 15}
            cy={80 + Math.floor(i / 5) * 12}
            r={marked ? 5 : 3.4}
            fill={marked ? 'var(--ea-spine)' : 'var(--ea-cover-type)'}
            opacity={marked ? 1 : 0.35}
          />
        )
      })}
      <rect x='20' y='128' width='60' height='2' rx='1' fill='var(--ea-cover-type)' opacity='.3' />
    </g>
  )
}

function AuthorCoverLamp() {
  return (
    <g>
      <circle cx='70' cy='86' r='30' fill='var(--ea-cover-type)' opacity='.12' />
      <circle cx='70' cy='86' r='14' fill='var(--ea-spine)' opacity='.3' />
      <rect x='12' y='112' width='56' height='10' rx='2' fill='var(--ea-spine)' opacity='.85' />
      <rect x='18' y='102' width='46' height='10' rx='2' fill='var(--ea-spine)' opacity='.55' />
      <rect x='14' y='92' width='40' height='10' rx='2' fill='var(--ea-cover-type)' opacity='.35' />
      <rect x='0' y='122' width='100' height='17' fill='var(--ea-cover-type)' opacity='.18' />
    </g>
  )
}

function AuthorCoverPath() {
  return (
    <g>
      <circle cx='84' cy='30' r='7' fill='var(--ea-cover-type)' opacity='.8' />
      <path
        d='M92 139c-10-14-34-14-30-28s24-12 14-26-46-6-50-18'
        fill='none'
        stroke='var(--ea-spine)'
        strokeWidth='8'
        strokeLinecap='round'
        opacity='.55'
      />
      {[
        [20, 94],
        [42, 112],
        [28, 126],
        [72, 40],
        [60, 28],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r='1.8' fill='var(--ea-cover-type)' opacity='.7' />
      ))}
    </g>
  )
}

function AuthorCoverSunrise() {
  return (
    <g>
      <circle cx='50' cy='96' r='38' fill='var(--ea-cover-type)' opacity='.12' />
      <path d='M20 96a30 30 0 0 1 60 0Z' fill='var(--ea-spine)' opacity='.9' />
      <rect x='0' y='96' width='100' height='43' fill='var(--ea-spine)' opacity='.25' />
      <rect x='14' y='106' width='72' height='2' rx='1' fill='var(--ea-cover-type)' opacity='.35' />
      <rect x='22' y='116' width='56' height='2' rx='1' fill='var(--ea-cover-type)' opacity='.35' />
      <rect x='34' y='126' width='32' height='2' rx='1' fill='var(--ea-cover-type)' opacity='.35' />
    </g>
  )
}

function CoverArt({ art, className }: { art: EliasCoverArt; className?: string }) {
  return (
    <svg
      className={className}
      viewBox='0 0 100 139'
      preserveAspectRatio='xMidYMid slice'
      aria-hidden='true'
      focusable='false'
    >
      {art === 'days' && <AuthorCoverDays />}
      {art === 'lamp' && <AuthorCoverLamp />}
      {art === 'path' && <AuthorCoverPath />}
      {art === 'sunrise' && <AuthorCoverSunrise />}
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/*  Button                                                             */
/* ------------------------------------------------------------------ */

interface EliasButtonProps {
  label: string
  icon?: 'right' | 'up-right'
  href?: string
  disabled?: boolean
  onClick?: () => void
  className?: string
}

function EliasButton({ label, icon = 'right', href, disabled, onClick, className }: EliasButtonProps) {
  const diagonal = icon === 'up-right'
  const ArrowIcon = diagonal ? ArrowUpRightIcon : ArrowRightIcon
  const classes = cn('ea-cta', diagonal && 'ea-cta-diagonal', className)
  const inner = (
    <>
      <span className='ea-cta-label'>{label}</span>
      <span className='ea-cta-mark' aria-hidden='true'>
        <ArrowIcon className='ea-cta-arrow ea-cta-arrow-out' strokeWidth={2} />
        <ArrowIcon className='ea-cta-arrow ea-cta-arrow-in' strokeWidth={2} />
      </span>
    </>
  )
  if (href) {
    return (
      <a className={classes} href={href} onClick={onClick}>
        {inner}
      </a>
    )
  }
  return (
    <button className={classes} type='button' disabled={disabled} onClick={onClick}>
      {inner}
    </button>
  )
}

/* ------------------------------------------------------------------ */
/*  Masked word                                                        */
/* ------------------------------------------------------------------ */

interface MaskedWordProps {
  text: string
  delay: number
  from: 'below' | 'above'
  reverse?: boolean
  letterStagger?: number
}

function MaskedWord({ text, delay, from, reverse = false, letterStagger = LETTER_STAGGER }: MaskedWordProps) {
  const reduced = useReduce()
  const chars = Array.from(text)
  const hiddenY = from === 'below' ? '105%' : '-105%'

  return (
    <>
      {chars.map((char, index) => {
        const order = reverse ? chars.length - 1 - index : index
        return (
          <span key={`${char}-${index}`} className='ea-letter-mask inline-block' aria-hidden='true'>
            <m.span
              className='inline-block'
              initial={{ y: hiddenY }}
              animate={{ y: '0%' }}
              transition={reveal(reduced, delay + order * letterStagger, 1.05)}
            >
              {char === ' ' ? '\u00A0' : char}
            </m.span>
          </span>
        )
      })}
    </>
  )
}

/* ------------------------------------------------------------------ */
/*  Navigation                                                         */
/* ------------------------------------------------------------------ */

function NavLink({ item, step, active }: { item: EliasNavItem; step: number; active: boolean }) {
  const reduced = useReduce()
  return (
    <m.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reveal(reduced, DELAYS.nav + 0.15 + step * 0.08, 0.8)}
    >
      <a
        href={item.href}
        className={cn(
          'ea-nav-link inline-flex min-h-11 items-center gap-2 font-medium uppercase',
          active ? 'text-ea-accent' : 'text-ea-ink',
        )}
        aria-current={active ? 'location' : undefined}
      >
        <span className='ea-roll' aria-hidden='true'>
          <span>{item.label}</span>
          <span>{item.label}</span>
        </span>
        <span className='sr-only'>{item.label}</span>
      </a>
    </m.li>
  )
}

function HeroNavbar() {
  const { BRAND, NAV_LINKS, NAV_CTA } = useElias()
  const reduced = useReduce()
  const hrefs = useMemo(
    () => [...NAV_LINKS.left, ...NAV_LINKS.right].map((item) => item.href),
    [NAV_LINKS],
  )
  const active = useActiveSection(hrefs)
  let step = 0
  const leftSteps = NAV_LINKS.left.map(() => step++)
  const rightSteps = NAV_LINKS.right.map(() => step++)

  return (
    <header className='ea-wrap'>
      <nav aria-label='Main' className='ea-nav'>
        <a
          href={BRAND.href}
          className='ea-nav-logo font-ea-display text-ea-accent font-black uppercase leading-none overflow-y-clip'
          aria-label={`${BRAND.name}, back to top`}
        >
          <m.span
            className='block'
            aria-hidden='true'
            initial={{ y: '105%' }}
            animate={{ y: '0%' }}
            transition={reveal(reduced, DELAYS.nav + 0.1, 0.9)}
          >
            <img
              className='ea-brand-icon'
              src='/navis-bird-icon.png'
              alt=''
              width={800}
              height={800}
              draggable={false}
            />
          </m.span>
        </a>
        <ThemeControls className='ea-nav-controls' />
        <div className='ea-nav-links'>
          <ul className='ea-nav-left'>
            {NAV_LINKS.left.map((item, i) => (
              <NavLink key={item.href} item={item} step={leftSteps[i]} active={active === item.href} />
            ))}
          </ul>
          <ul className='ea-nav-right'>
            {NAV_LINKS.right.map((item, i) => (
              <NavLink key={item.href} item={item} step={rightSteps[i]} active={active === item.href} />
            ))}
          </ul>
        </div>
        {NAV_CTA && (
          <m.div
            className='ea-nav-cta'
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reveal(reduced, DELAYS.nav + 0.15 + step * 0.08, 0.8)}
          >
            <EliasButton label={NAV_CTA.label} href={NAV_CTA.href} icon='up-right' />
          </m.div>
        )}
      </nav>
    </header>
  )
}

/* ------------------------------------------------------------------ */
/*  Intro copy                                                         */
/* ------------------------------------------------------------------ */

const WRITTEN = {
  hidden: { opacity: 0, y: '.45em', clipPath: 'inset(0% 0% 100% 0%)' },
  shown: { opacity: 1, y: '0em', clipPath: 'inset(-20% -5% -35% -5%)' },
} as const

function AuthorIntro() {
  const { INTRO } = useElias()
  const reduced = useReduce()
  const start = DELAYS.intro

  return (
    <div className='ea-intro'>
      {INTRO.roles.length > 0 && (
        <m.p
          className='ea-intro-roles text-ea-ink font-medium uppercase'
          initial={WRITTEN.hidden}
          animate={WRITTEN.shown}
          transition={reveal(reduced, start + 0.1, 0.9)}
        >
          {INTRO.roles.map((role) => (
            <span key={role}>{role}</span>
          ))}
        </m.p>
      )}
      <p className='ea-intro-headline text-ea-ink font-medium'>
        {INTRO.headline.map((line, i) => (
          <m.span
            key={line}
            className='block'
            initial={WRITTEN.hidden}
            animate={WRITTEN.shown}
            transition={reveal(reduced, start + 0.1 + i * 0.09, 0.9)}
          >
            {line}
          </m.span>
        ))}
      </p>
      <m.hr
        className='ea-intro-rule bg-ea-accent border-0'
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={reveal(reduced, start + 0.45, 1)}
      />
      <m.p
        className='ea-intro-description text-ea-muted font-light'
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reveal(reduced, start + 0.55, 0.9)}
      >
        {INTRO.description}
      </m.p>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Social links                                                       */
/* ------------------------------------------------------------------ */

function SocialLinks() {
  const { SOCIAL_LINKS } = useElias()
  const reduced = useReduce()
  return (
    <m.ul
      className='ea-socials text-ea-ink'
      aria-label='Social links'
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reveal(reduced, DELAYS.socials, 0.9)}
    >
      {SOCIAL_LINKS.map((link, i) => (
        <Fragment key={link.href}>
          {i > 0 && (
            <li className='ea-social-sep text-ea-accent' aria-hidden='true'>
              /
            </li>
          )}
          <li>
            <a className='ea-link inline-flex min-h-11 items-center' href={link.href} target='_blank' rel='noreferrer'>
              {link.label}
            </a>
          </li>
        </Fragment>
      ))}
    </m.ul>
  )
}

/* ------------------------------------------------------------------ */
/*  Featured book (3D repository carousel)                             */
/* ------------------------------------------------------------------ */

function FeaturedBook() {
  const { BOOKS, BOOK_CARD, NAME, REDUCED } = useElias()
  const reduced = useReduce()
  const onScreen = useContext(OnScreenContext)
  const finePointer = useMediaQuery(MEDIA.finePointer)

  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const [cycled, setCycled] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [playing, setPlaying] = useState(true)
  const swapRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const shownRef = useRef(0)

  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const peek = useMotionValue(0)
  const openness = useMotionValue(0)

  const turnActive = finePointer && !reduced && !open
  const turnX = useSpring(pointerX, { stiffness: 160, damping: 20, mass: 0.7 })
  const turnY = useSpring(pointerY, { stiffness: 160, damping: 20, mass: 0.7 })
  const springOpen = useSpring(openness, { stiffness: 90, damping: 17, mass: 0.9 })

  const rotateY = useTransform(
    () => (REST.rotateY + turnX.get() * BOOK.tilt) * (1 - springOpen.get()) + turnX.get() * 3 * springOpen.get(),
  )
  const rotateX = useTransform(
    () => (REST.rotateX + turnY.get() * BOOK.tilt * 0.5) * (1 - springOpen.get()) - turnY.get() * 2 * springOpen.get(),
  )
  const shiftX = useTransform(() => `${springOpen.get() * 50}%`)
  const scale = useTransform(() => 1 + springOpen.get() * 0.2)
  const shadowScale = useTransform(() => 1 + springOpen.get() * 1.1)
  const coverRotate = useTransform(() => -Math.max(peek.get() * BOOK.open, springOpen.get() * 178))

  const clearSwap = useCallback(() => {
    if (swapRef.current) {
      clearTimeout(swapRef.current)
      swapRef.current = null
    }
  }, [])

  const closeBook = useCallback(() => {
    setOpen(false)
    peek.set(0)
    openness.set(0)
    if (reduced) springOpen.jump(0)
    clearSwap()
    swapRef.current = setTimeout(
      () => {
        swapRef.current = null
        shownRef.current = 0
        setCycled(true)
        setIndex((i) => (i + 1) % BOOKS.length)
      },
      reduced ? 0 : 650,
    )
  }, [BOOKS.length, clearSwap, openness, peek, reduced, springOpen])

  const openBook = () => {
    setOpen(true)
    peek.set(0)
    openness.set(1)
    if (reduced) springOpen.jump(1)
  }

  const handleClick = () => {
    if (open) closeBook()
    else openBook()
  }

  const goTo = (direction: number) => {
    if (BOOKS.length < 2) return
    clearSwap()
    if (open) {
      setOpen(false)
      openness.set(0)
      if (reduced) springOpen.jump(0)
    }
    peek.set(0)
    shownRef.current = 0
    setCycled(true)
    setIndex((i) => (i + direction + BOOKS.length) % BOOKS.length)
  }

  useEffect(() => clearSwap, [clearSwap])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeBook()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, closeBook])

  // Auto-advance, paused on hover, while open, offscreen, reduced motion, or via the pause button.
  useEffect(() => {
    if (!onScreen || hovered || open || reduced || !playing || BOOKS.length < 2) {
      shownRef.current = 0
      return
    }
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      shownRef.current += now - last
      last = now
      if (shownRef.current >= BOOK.cycle * 1000) {
        shownRef.current = 0
        setCycled(true)
        setIndex((i) => (i + 1) % BOOKS.length)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [BOOKS.length, hovered, index, onScreen, open, playing, reduced])

  const handlePointerEnter = () => {
    setHovered(true)
    if (turnActive) peek.set(1)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!turnActive) return
    const rect = event.currentTarget.getBoundingClientRect()
    pointerX.set(((event.clientX - rect.left) / rect.width) * 2 - 1)
    pointerY.set(((event.clientY - rect.top) / rect.height) * 2 - 1)
  }

  const handlePointerLeave = () => {
    setHovered(false)
    peek.set(0)
    pointerX.set(0)
    pointerY.set(0)
  }

  const book = BOOKS[index]
  const folio = `${String(index + 1).padStart(2, '0')} / ${String(BOOKS.length).padStart(2, '0')}`

  return (
    <figure className='ea-book'>
      <m.button
        type='button'
        className='ea-book-frame block w-full overflow-hidden'
        aria-expanded={open}
        aria-label={`${open ? BOOK_CARD.close : BOOK_CARD.open} ${book.title}`}
        initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
        animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
        transition={reveal(reduced, DELAYS.book, 1.05)}
        onClick={handleClick}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <span className='ea-book-stage'>
          <m.span className='ea-book-shadow' style={{ scaleX: shadowScale }} aria-hidden='true' />
          <AnimatePresence initial={false}>
            <m.span
              key={index}
              className='ea-book-slot'
              initial={{ x: '100%' }}
              animate={{ x: '0%' }}
              exit={{ x: '-100%' }}
              transition={{ duration: reduced ? 0 : 0.9, ease: [0.65, 0, 0.35, 1] }}
            >
              <m.span
                className='ea-book-3d'
                data-art={book.art}
                style={{ rotateY, rotateX, x: shiftX, scale }}
                initial={cycled ? false : { y: '18%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={reveal(reduced, DELAYS.book + 0.35, 1.1)}
              >
                <span className='ea-book-back' aria-hidden='true' />
                <span className='ea-book-edge' aria-hidden='true' />
                <span className='ea-book-spine' aria-hidden='true'>
                  <span>{book.title}</span>
                </span>
                <span className='ea-book-page' aria-hidden='true'>
                  <span className='ea-book-page-text'>{book.text}</span>
                  <span className='ea-book-folio'>{folio}</span>
                </span>
                <span className='ea-book-hinge'>
                  <m.span className='ea-book-cover' style={{ rotateY: coverRotate }}>
                    <span className='ea-book-cover-front'>
                      <CoverArt art={book.art} className='ea-book-art' />
                      <span className='ea-book-title font-ea-display'>
                        {book.coverLines.map((line) => (
                          <span key={line} className='block'>
                            {line}
                          </span>
                        ))}
                      </span>
                      <span className='ea-book-byline font-ea-sans'>{`${NAME.first} ${NAME.last}`}</span>
                    </span>
                    <span className='ea-book-cover-inside'>
                      <span className='ea-book-page-chapter'>{book.chapter}</span>
                      <span className='ea-book-inside-title font-ea-display'>{book.chapterTitle}</span>
                    </span>
                  </m.span>
                </span>
              </m.span>
            </m.span>
          </AnimatePresence>
        </span>
      </m.button>

      <p className='sr-only' aria-live='polite'>
        {open ? `${book.title}: ${book.text}` : ''}
      </p>

      <figcaption className='ea-book-caption'>
        <m.span
          className='ea-book-label text-ea-ink'
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={reveal(reduced, DELAYS.book + 0.3, 0.8)}
        >
          {book.label}
        </m.span>
        <div className='ea-book-controls'>
          <button
            type='button'
            className='ea-book-ctrl'
            onClick={() => goTo(-1)}
            disabled={BOOKS.length < 2}
            aria-label='Previous repository'
          >
            <ChevronLeftIcon size={18} strokeWidth={2} aria-hidden='true' />
          </button>
          <button
            type='button'
            className='ea-book-ctrl'
            onClick={() => goTo(1)}
            disabled={BOOKS.length < 2}
            aria-label='Next repository'
          >
            <ChevronRightIcon size={18} strokeWidth={2} aria-hidden='true' />
          </button>
          {REDUCED !== true && (
            <button
              type='button'
              className='ea-book-ctrl ea-book-pause'
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause automatic advance' : 'Resume automatic advance'}
            >
              {playing ? (
                <PauseIcon size={16} strokeWidth={2} aria-hidden='true' />
              ) : (
                <PlayIcon size={16} strokeWidth={2} aria-hidden='true' />
              )}
            </button>
          )}
        </div>
        <a
          className='ea-book-arrow'
          href={book.href ?? BOOK_CARD.href}
          target='_blank'
          rel='noreferrer'
          aria-label={`Open ${book.title} on GitHub`}
        >
          <span className='ea-cta-mark ea-cta-diagonal' aria-hidden='true'>
            <ArrowUpRightIcon className='ea-cta-arrow ea-cta-arrow-out' strokeWidth={2} />
            <ArrowUpRightIcon className='ea-cta-arrow ea-cta-arrow-in' strokeWidth={2} />
          </span>
        </a>
      </figcaption>
    </figure>
  )
}

/* ------------------------------------------------------------------ */
/*  Hero section                                                       */
/* ------------------------------------------------------------------ */

function HeroSection() {
  const { BOOKS, SOCIAL_LINKS, NAME, PORTRAIT } = useElias()
  const reduced = useReduce()
  const finePointer = useMediaQuery(MEDIA.finePointer)
  const composition = useMediaQuery(MEDIA.composition)
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const spotOpenRef = useRef(false)
  const [spotReady, setSpotReady] = useState(false)
  const [onScreen, setOnScreen] = useState(true)
  const fullName = NAME.full || `${NAME.first} ${NAME.last}`

  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const depthX = useSpring(pointerX, DEPTH_SPRING)
  const depthY = useSpring(pointerY, DEPTH_SPRING)
  const firstX = useTransform(depthX, (value) => value * -DEPTH.first)
  const firstY = useTransform(depthY, (value) => value * -DEPTH.first * 0.4)
  const lastX = useTransform(depthX, (value) => value * -DEPTH.last)
  const lastY = useTransform(depthY, (value) => value * -DEPTH.last * 0.3)
  // The portrait moves sideways only, so its cut-off bottom edge never lifts off the hero's bottom edge
  const portraitX = useTransform(depthX, (value) => value * DEPTH.portrait)

  // Spotlight centre and radius, written into CSS variables the layer masks read
  const spotX = useMotionValue(0)
  const spotY = useMotionValue(0)
  const spotRadius = useMotionValue(0)
  const spotCentreX = useSpring(spotX, SPOT_SPRING)
  const spotCentreY = useSpring(spotY, SPOT_SPRING)
  const spotXVar = useMotionTemplate`${spotCentreX}px`
  const spotYVar = useMotionTemplate`${spotCentreY}px`
  const spotRadiusVar = useMotionTemplate`${spotRadius}px`
  const spotStyle = {
    '--ea-spot-x': spotXVar,
    '--ea-spot-y': spotYVar,
    '--ea-spot-r': spotRadiusVar,
  } as MotionStyle

  const depthActive = finePointer && !reduced
  const spotActive = depthActive && composition && spotReady
  const cursorActive = finePointer && !reduced

  useEffect(() => {
    if (reduced || !finePointer || !composition) return
    const timer = window.setTimeout(() => setSpotReady(true), SPOTLIGHT.readyAfter * 1000)
    return () => window.clearTimeout(timer)
  }, [reduced, finePointer, composition])

  useEffect(() => {
    if (spotActive) return
    spotOpenRef.current = false
    pointerX.set(0)
    pointerY.set(0)
    spotRadius.set(0)
  }, [spotActive, pointerX, pointerY, spotRadius])

  useEffect(() => {
    const el = sectionRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    let intersecting = true
    const sync = () => setOnScreen(intersecting && document.visibilityState === 'visible')
    const observer = new IntersectionObserver(
      (entries) => {
        intersecting = entries[0]?.isIntersecting ?? true
        sync()
      },
      { threshold: 0.15 },
    )
    observer.observe(el)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!depthActive) return
    pointerX.set((event.clientX / window.innerWidth) * 2 - 1)
    pointerY.set((event.clientY / window.innerHeight) * 2 - 1)
    if (!spotActive || !canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    if (!spotOpenRef.current) {
      spotOpenRef.current = true
      // Fully closed, place it under the cursor first so it opens there instead of gliding over
      if (spotRadius.get() < 1) {
        spotCentreX.jump(x)
        spotCentreY.jump(y)
      }
      animate(spotRadius, SPOTLIGHT.radius, { duration: 0.6, ease: EASE })
    }
    spotX.set(x)
    spotY.set(y)
  }

  const handlePointerLeave = () => {
    if (!depthActive) return
    pointerX.set(0)
    pointerY.set(0)
    spotOpenRef.current = false
    animate(spotRadius, 0, { duration: 0.45, ease: EASE })
  }

  return (
    <section
      ref={sectionRef}
      id='top'
      className={cn('ea-hero bg-ea-page text-ea-ink font-ea-sans relative', cursorActive && 'ea-has-cursor')}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <AuthorInkFilters />
      {cursorActive && <InkCursor />}
      <HeroNavbar />
      <div className='ea-wrap ea-stage'>
        <m.div ref={canvasRef} className='ea-canvas' style={spotStyle}>
          <div className='ea-figure'>
            <div className='ea-layer ea-layer-name ea-layer-base'>
              <h1 className='ea-name font-ea-display font-black uppercase'>
                <span className='sr-only'>{fullName}</span>
                <m.span
                  className='ea-name-first text-ea-accent'
                  aria-hidden='true'
                  style={{ x: firstX, y: firstY }}
                >
                  <MaskedWord text={NAME.first} delay={DELAYS.first} from='below' />
                </m.span>
                <m.span
                  className='ea-name-last text-ea-ink'
                  aria-hidden='true'
                  style={{ x: lastX, y: lastY }}
                >
                  <MaskedWord text={NAME.last} delay={DELAYS.last} from='above' reverse />
                </m.span>
              </h1>
            </div>

            {spotActive && (
              <div aria-hidden='true' className='ea-layer ea-layer-name ea-layer-ink'>
                <div className='ea-name font-ea-display font-black uppercase'>
                  <m.span className='ea-name-first ea-ink-first' style={{ x: firstX, y: firstY }}>
                    {NAME.first}
                  </m.span>
                  <m.span className='ea-name-last ea-ink-last' style={{ x: lastX, y: lastY }}>
                    {NAME.last}
                  </m.span>
                </div>
              </div>
            )}

            {PORTRAIT && (
              <div className='ea-layer ea-layer-portrait ea-layer-base'>
                <m.img
                  className='ea-portrait'
                  src={PORTRAIT.src}
                  alt={PORTRAIT.alt}
                  width={PORTRAIT.width}
                  height={PORTRAIT.height}
                  fetchPriority='high'
                  decoding='async'
                  draggable={false}
                  style={{ x: portraitX }}
                  initial={{ clipPath: 'inset(100% 0% 0% 0%)', scale: 1.035 }}
                  animate={{ clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }}
                  transition={reveal(reduced, DELAYS.portrait, 1.2)}
                />
              </div>
            )}

            {spotActive && PORTRAIT && (
              <div aria-hidden='true' className='ea-layer ea-layer-portrait ea-layer-ink'>
                <m.img
                  className='ea-portrait ea-ink-portrait'
                  src={PORTRAIT.src}
                  alt=''
                  width={PORTRAIT.width}
                  height={PORTRAIT.height}
                  decoding='async'
                  draggable={false}
                  style={{ x: portraitX }}
                />
              </div>
            )}
          </div>
          <AuthorIntro />
          <OnScreenContext.Provider value={onScreen}>
            {BOOKS.length > 0 && <FeaturedBook />}
          </OnScreenContext.Provider>
          {SOCIAL_LINKS.length > 0 && <SocialLinks />}
        </m.div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/*  Root                                                               */
/* ------------------------------------------------------------------ */

export function Elias({
  brand = DEFAULT_BRAND,
  navLinks = DEFAULT_NAV_LINKS,
  navCta,
  name = DEFAULT_NAME,
  intro = DEFAULT_INTRO,
  portrait,
  books = [],
  bookCard = DEFAULT_BOOK_CARD,
  socialLinks = [],
  reducedMotion,
  className,
}: EliasProps) {
  const value = useMemo<EliasContextValue>(
    () => ({
      BRAND: brand,
      NAV_LINKS: navLinks,
      NAV_CTA: navCta ?? null,
      NAME: { first: name.first, last: name.last, full: name.full ?? `${name.first} ${name.last}` },
      INTRO: intro,
      PORTRAIT: portrait ?? null,
      BOOKS: books,
      BOOK_CARD: bookCard,
      SOCIAL_LINKS: socialLinks,
      REDUCED: reducedMotion,
    }),
    [brand, navLinks, navCta, name, intro, portrait, books, bookCard, socialLinks, reducedMotion],
  )

  return (
    <EliasContext.Provider value={value}>
      <LazyMotion features={domAnimation}>
        <style>{BLOCK_CSS}</style>
        <div data-slot='elias' className={cn('bg-ea-page', className)} style={{ width: '100%' }}>
          <HeroSection />
        </div>
      </LazyMotion>
    </EliasContext.Provider>
  )
}

export default Elias

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */

const BLOCK_CSS = `
[data-slot='elias'],
.ea-hero {
  --color-ea-page: var(--md-sys-color-surface);
  --color-ea-accent: var(--md-sys-color-primary);
  --color-ea-ink: var(--md-sys-color-on-surface);
  --color-ea-muted: var(--md-sys-color-on-surface-variant);
  --color-ea-paper: var(--md-sys-color-surface-container-high);
  --font-ea-display: var(--font-display);
  --font-ea-sans: var(--font-sans);
  --font-ea-mono: ui-monospace, 'Cascadia Mono', 'SFMono-Regular', Menlo, Consolas, monospace;
}

@layer utilities {
  .bg-ea-page { background-color: var(--color-ea-page); }
  .bg-ea-ink { background-color: var(--color-ea-ink); }
  .bg-ea-accent { background-color: var(--color-ea-accent); }
  .text-ea-page { color: var(--color-ea-page); }
  .text-ea-ink { color: var(--color-ea-ink); }
  .text-ea-accent { color: var(--color-ea-accent); }
  .text-ea-muted { color: var(--color-ea-muted); }
  .font-ea-display { font-family: var(--font-ea-display); }
  .font-ea-sans { font-family: var(--font-ea-sans); }
  .font-ea-mono { font-family: var(--font-ea-mono); }
}

.ea-hero {
  --ea-gutter: 16px;
  --ea-nav-h: 84px;
  --ea-w: min(100cqw - 2 * var(--ea-gutter), 1440px);
  container-type: inline-size;
  min-height: 100svh;
  overflow: clip;
}

.ea-wrap {
  width: var(--ea-w);
  margin-inline: auto;
}

/* ---------- navigation ---------- */

.ea-nav {
  container-type: inline-size;
  display: grid;
  grid-template-columns: 1fr auto auto;
  grid-template-areas:
    'logo controls cta'
    'links links links';
  align-items: center;
  column-gap: 4px;
  row-gap: 2px;
  padding-block: 8px 2px;
}

.ea-nav-logo {
  grid-area: logo;
  justify-self: start;
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-size: 24px;
  letter-spacing: -0.045em;
  text-decoration: none;
}

.ea-brand-icon {
  display: block;
  width: 44px;
  height: 44px;
  object-fit: contain;
}

[data-mode='dark'] .ea-brand-icon {
  filter: drop-shadow(0 0 1px var(--color-ea-ink));
}

.ea-nav-controls {
  grid-area: controls;
  justify-self: end;
}

.ea-nav-cta {
  grid-area: cta;
  justify-self: end;
}

.ea-nav-links {
  grid-area: links;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 2px;
}

.ea-nav-left,
.ea-nav-right {
  display: flex;
  align-items: center;
  gap: clamp(14px, 5vw, 28px);
  margin: 0;
  padding: 0;
  list-style: none;
  white-space: nowrap;
}

.ea-nav-link {
  font-size: clamp(13px, 3.3vw, 14px);
  letter-spacing: 0.08em;
  text-decoration: none;
}

.ea-nav-link[aria-current]::before {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.ea-roll {
  position: relative;
  display: inline-block;
  overflow: hidden;
  line-height: 1.25;
}

.ea-roll > span {
  display: block;
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.ea-roll > span + span {
  position: absolute;
  inset: 0;
  transform: translateY(100%);
}

@media (hover: hover) {
  .ea-roll:hover > span:first-child,
  .ea-roll:focus-visible > span:first-child {
    transform: translateY(-100%);
  }
  .ea-roll:hover > span + span,
  .ea-roll:focus-visible > span + span {
    transform: translateY(0);
  }
}

@media (max-width: 1023px) {
  .ea-nav-cta .ea-cta {
    gap: 0;
    padding: 4px;
  }
  .ea-nav-cta .ea-cta-label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}

@media (min-width: 1024px) {
  .ea-nav {
    --ea-nav-u: calc(100cqw / 1280);
    grid-template-columns: auto auto minmax(0, 1fr) minmax(0, 1fr) auto;
    grid-template-areas: 'logo controls left right cta';
    height: var(--ea-nav-h);
    padding-block: 0;
    column-gap: clamp(12px, 2vw, 28px);
  }
  .ea-nav-logo {
    grid-area: logo;
    font-size: clamp(26px, 29 * var(--ea-nav-u), 32px);
  }
  .ea-nav-controls {
    grid-area: controls;
    justify-self: start;
  }
  .ea-nav-links {
    display: contents;
  }
  .ea-nav-left {
    grid-area: left;
    justify-self: end;
    gap: clamp(18px, 2.6vw, 32px);
  }
  .ea-nav-right {
    grid-area: right;
    justify-self: start;
    gap: clamp(18px, 2.6vw, 32px);
  }
  .ea-nav-cta {
    grid-area: cta;
  }
  .ea-nav-link {
    font-size: clamp(13px, 14 * var(--ea-nav-u), 15px);
  }
}

/* ---------- call to action ---------- */

.ea-cta {
  --ea-cta-mark: 34px;
  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  gap: 14px;
  height: 44px;
  padding-inline: 20px 5px;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--color-ea-ink) 58%, transparent);
  border-radius: 999px;
  color: var(--color-ea-ink);
  font-family: var(--font-ea-sans);
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
  text-decoration: none;
  transition:
    color 0.4s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.ea-cta::before {
  content: '';
  position: absolute;
  z-index: -1;
  top: 50%;
  right: calc(5px + var(--ea-cta-mark) / 2);
  width: var(--ea-cta-mark);
  height: var(--ea-cta-mark);
  margin: calc(var(--ea-cta-mark) / -2) calc(var(--ea-cta-mark) / -2) 0 0;
  border-radius: 50%;
  background: var(--color-ea-ink);
  transform: scale(0);
  transition: transform 0.65s cubic-bezier(0.16, 1, 0.3, 1);
}

.ea-cta-label {
  position: relative;
}

.ea-cta-mark {
  position: relative;
  display: grid;
  place-items: center;
  width: var(--ea-cta-mark);
  height: var(--ea-cta-mark);
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 50%;
  background: var(--color-ea-accent);
  color: var(--color-ea-page);
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.ea-cta-arrow {
  position: absolute;
  width: 44%;
  height: 44%;
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.ea-cta-arrow-in {
  transform: translateX(-160%);
}

.ea-cta-diagonal .ea-cta-arrow-in {
  transform: translate(-160%, 160%);
}

.ea-cta:disabled {
  opacity: 0.4;
}

@media (hover: hover) {
  .ea-cta:not(:disabled):hover {
    border-color: var(--color-ea-ink);
    color: var(--color-ea-page);
  }
  .ea-cta:not(:disabled):hover::before {
    transform: scale(14);
  }
  .ea-cta:not(:disabled):hover .ea-cta-mark {
    transform: scale(1.06);
  }
  .ea-cta:not(:disabled):hover .ea-cta-arrow-out {
    transform: translateX(160%);
  }
  .ea-cta-diagonal:not(:disabled):hover .ea-cta-arrow-out {
    transform: translate(160%, -160%);
  }
  .ea-cta:not(:disabled):hover .ea-cta-arrow-in {
    transform: translate(0, 0);
  }
}

.ea-cta:focus-visible {
  border-color: var(--color-ea-ink);
  color: var(--color-ea-page);
  outline: 2px solid var(--color-ea-accent);
  outline-offset: 3px;
}

.ea-cta:focus-visible::before {
  transform: scale(14);
}

.ea-cta:focus-visible .ea-cta-arrow-out {
  transform: translateX(160%);
}

.ea-cta-diagonal:focus-visible .ea-cta-arrow-out {
  transform: translate(160%, -160%);
}

.ea-cta:focus-visible .ea-cta-arrow-in {
  transform: translate(0, 0);
}

/* ---------- stage ---------- */

.ea-stage {
  padding-block: 8px 36px;
}

.ea-canvas {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas:
    'figure'
    'intro'
    'book'
    'socials';
  row-gap: 32px;
}

.ea-figure {
  grid-area: figure;
  position: relative;
  container-type: inline-size;
  min-width: 0;
  --ea-portrait-top: clamp(4px, 1.5cqw, 14px);
  --ea-sheet-width: clamp(220px, 64cqw, 360px);
  --ea-sheet-height: clamp(248px, 76cqw, 320px);
  --ea-sheet-gap: clamp(10px, 3cqw, 18px);
}

.ea-layer {
  display: contents;
}

.ea-ink-filters {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  pointer-events: none;
}

.ea-ink-duotone-hi {
  flood-color: var(--color-ea-page);
  flood-color: color-mix(in srgb, var(--color-ea-page) 88%, var(--md-sys-color-primary) 12%);
}

.ea-ink-duotone-lo {
  flood-color: var(--color-ea-ink);
}

[data-mode='dark'] .ea-ink-duotone-hi {
  flood-color: var(--color-ea-ink);
  flood-color: color-mix(in srgb, var(--color-ea-ink) 88%, var(--md-sys-color-primary) 12%);
}

[data-mode='dark'] .ea-ink-duotone-lo {
  flood-color: var(--color-ea-page);
  flood-color: var(--md-sys-color-primary-container);
}

.ea-ink-first,
.ea-ink-last {
  color: var(--color-ea-accent);
  filter: url(#ea-ink-outline);
}

.ea-ink-last {
  color: var(--color-ea-ink);
}

.ea-ink-portrait {
  filter: url(#ea-ink-duotone);
}

.ea-cursor {
  position: absolute;
  inset: 0;
  z-index: 60;
  overflow: hidden;
  pointer-events: none;
}

.ea-has-cursor,
.ea-has-cursor * {
  cursor: none;
}

.ea-cursor-ring {
  border: 1.5px solid var(--color-ea-accent);
}

.ea-cursor-dot {
  background: var(--color-ea-accent);
  box-shadow: 0 0 0 2px var(--color-ea-page);
}

.ea-cursor-disc {
  background: var(--color-ea-accent);
  color: var(--color-ea-page);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.ea-figure::after {
  content: '';
  display: block;
  width: var(--ea-sheet-width);
  height: var(--ea-sheet-height);
  margin: var(--ea-sheet-gap) 0 0 auto;
  border-radius: clamp(14px, 4cqw, 22px) clamp(14px, 4cqw, 22px) 0 0;
  background: var(--color-ea-paper);
}

.ea-name {
  position: relative;
  display: flex;
  flex-direction: column;
  margin: 0;
  line-height: 0.86;
  --ea-mask-top: 0.01em;
  --ea-mask-bottom: 0.01em;
}

.ea-letter-mask {
  clip-path: inset(var(--ea-mask-top) -0.25em var(--ea-mask-bottom) -0.25em);
}

.ea-name-first,
.ea-name-last {
  letter-spacing: -0.01em;
}

.ea-name-first {
  font-size: 15.1cqw;
  margin-left: -0.02em;
}

.ea-name-last {
  align-self: flex-end;
  font-size: 11.1cqw;
}

.ea-portrait {
  display: block;
  position: absolute;
  z-index: 1;
  top: var(--ea-portrait-top);
  right: 10cqw;
  width: auto;
  height: calc(100% - var(--ea-portrait-top));
  max-width: none;
  margin: 0;
  border-radius: 0;
  box-shadow: none;
  object-fit: contain;
  object-position: center bottom;
  transform-origin: center bottom;
}

.ea-intro {
  grid-area: intro;
  min-width: 0;
}

.ea-intro-roles {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25em 0.9em;
  margin: 0 0 14px;
  font-size: 11px;
  letter-spacing: 0.14em;
}

.ea-intro-headline {
  margin: 0 0 20px;
  font-size: clamp(24px, 6.8vw, 34px);
  line-height: 1.12;
  letter-spacing: -0.01em;
}

.ea-intro-rule {
  width: 52px;
  height: 2px;
  margin: 0 0 20px;
  border: 0;
  transform-origin: left center;
}

.ea-intro-description {
  max-width: 44ch;
  margin: 0;
  font-size: 15px;
  line-height: 1.55;
  text-wrap: pretty;
}

.ea-socials {
  grid-area: socials;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 10px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 14px;
}

.ea-social-sep {
  user-select: none;
}

.ea-link {
  position: relative;
  text-decoration: none;
}

.ea-link::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: calc(50% - 0.95em);
  height: 1px;
  background: currentColor;
  transform: scaleX(0);
  transform-origin: right center;
  transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
}

@media (hover: hover) {
  .ea-link:hover::after {
    transform: scaleX(1);
    transform-origin: left center;
  }
}

.ea-link:focus-visible {
  border-radius: 2px;
}

@media (min-width: 640px) {
  .ea-hero {
    --ea-gutter: 24px;
  }
  .ea-canvas {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    grid-template-areas:
      'figure figure'
      'intro book'
      'socials socials';
    column-gap: 32px;
  }
  .ea-intro {
    align-self: start;
  }
}

@media (min-width: 1024px) {
  .ea-hero {
    --ea-gutter: 40px;
  }
}

/* ---------- featured book ---------- */

.ea-book {
  grid-area: book;
  margin: 0;
  min-width: 0;
}

.ea-book-frame {
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  aspect-ratio: 324 / 207;
  border-radius: 10px;
  background: var(--color-ea-paper);
  container-type: size;
  color: inherit;
  font: inherit;
  text-align: left;
  -webkit-tap-highlight-color: transparent;
}

.ea-book-frame:focus-visible {
  outline: 2px solid var(--color-ea-accent);
  outline-offset: 3px;
}

.ea-book-stage {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  perspective: 900px;
}

.ea-book-slot {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  transform-style: preserve-3d;
}

.ea-book-shadow {
  position: absolute;
  bottom: 9cqh;
  width: 46cqh;
  height: 7cqh;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgb(0 0 0 / 0.32), transparent);
  filter: blur(4px);
}

.ea-book-3d {
  --ea-book-depth: 9cqh;
  --ea-book-paper: #fbf9f5;
  --ea-book-ink: #2a2522;
  --ea-book-muted: #6b645f;
  --ea-book-accent: color-mix(in srgb, var(--color-ea-accent) 45%, #17120f);
  --ea-cover: var(--md-sys-color-primary-container);
  --ea-cover-type: var(--md-sys-color-on-primary-container);
  --ea-spine: var(--md-sys-color-primary);
  --ea-spine-type: var(--md-sys-color-on-primary);
  position: relative;
  display: block;
  height: 74cqh;
  aspect-ratio: 0.72;
  transform-style: preserve-3d;
}

.ea-book-3d[data-art='lamp'] {
  --ea-cover: var(--md-sys-color-secondary-container);
  --ea-cover-type: var(--md-sys-color-on-secondary-container);
  --ea-spine: var(--md-sys-color-secondary);
  --ea-spine-type: var(--md-sys-color-on-secondary);
}

.ea-book-3d[data-art='path'] {
  --ea-cover: var(--md-sys-color-tertiary-container);
  --ea-cover-type: var(--md-sys-color-on-tertiary-container);
  --ea-spine: var(--md-sys-color-tertiary);
  --ea-spine-type: var(--md-sys-color-on-tertiary);
}

.ea-book-3d[data-art='sunrise'] {
  --ea-cover: var(--md-sys-color-surface-container-highest);
  --ea-cover-type: var(--md-sys-color-on-surface);
  --ea-spine: var(--md-sys-color-on-surface);
  --ea-spine-type: var(--md-sys-color-surface);
}

.ea-book-3d > span {
  position: absolute;
}

.ea-book-back {
  display: block;
  inset: 0;
  border-radius: 2px 5px 5px 2px;
  background: color-mix(in srgb, var(--ea-cover) 78%, black);
  transform: translateZ(calc(var(--ea-book-depth) / -2));
}

.ea-book-edge {
  display: block;
  top: 2%;
  right: 0;
  width: var(--ea-book-depth);
  height: 96%;
  background: repeating-linear-gradient(to right, #f3eee6 0 1.5px, #ddd5c8 1.5px 2.5px);
  transform: translateX(50%) rotateY(90deg);
}

.ea-book-spine {
  top: 0;
  left: 0;
  width: var(--ea-book-depth);
  height: 100%;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: var(--ea-spine);
  transform: translateX(-50%) rotateY(-90deg);
}

.ea-book-spine > span {
  color: var(--ea-spine-type);
  font-size: 3.4cqh;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
  transform: rotate(90deg);
}

.ea-book-page {
  inset: 2% 3% 2% 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2.5cqh;
  padding: 0 10% 0 14%;
  background:
    linear-gradient(to right, rgb(23 20 18 / 0.12), transparent 14%),
    var(--ea-book-paper);
  transform: translateZ(calc(var(--ea-book-depth) / 2 - 2px));
}

.ea-book-page-chapter {
  color: var(--ea-book-accent);
  font-size: 3cqh;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.ea-book-page-text {
  color: var(--ea-book-ink);
  font-size: 3.8cqh;
  line-height: 1.5;
  text-wrap: pretty;
}

.ea-book-folio {
  position: absolute;
  bottom: 6%;
  left: 0;
  right: 0;
  color: var(--ea-book-muted);
  font-size: 3cqh;
  text-align: center;
}

.ea-book-hinge {
  inset: 0;
  transform: translateZ(calc(var(--ea-book-depth) / 2));
  transform-style: preserve-3d;
}

.ea-book-cover {
  position: absolute;
  inset: 0;
  display: block;
  transform-origin: left center;
  transform-style: preserve-3d;
}

.ea-book-cover-front,
.ea-book-cover-inside {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
}

.ea-book-cover-front {
  justify-content: space-between;
  padding: 11% 10% 9%;
  border-radius: 2px 5px 5px 2px;
  overflow: hidden;
  background: var(--ea-cover);
  color: var(--ea-cover-type);
  box-shadow: inset 3px 0 0 rgb(255 255 255 / 0.25);
}

.ea-book-cover-inside {
  justify-content: center;
  gap: 2.5cqh;
  padding: 0 12%;
  border-radius: 5px 2px 2px 5px;
  background:
    linear-gradient(to left, rgb(23 20 18 / 0.12), transparent 14%),
    var(--ea-book-paper);
  transform: rotateY(180deg);
}

.ea-book-page-chapter,
.ea-book-inside-title {
  position: relative;
}

.ea-book-cover-inside .ea-book-page-chapter {
  color: var(--ea-book-accent);
  font-size: 3cqh;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.ea-book-inside-title {
  color: var(--ea-book-ink);
  font-size: 6.2cqh;
  font-weight: 800;
  line-height: 0.95;
  letter-spacing: -0.01em;
  text-transform: uppercase;
  overflow-wrap: anywhere;
}

.ea-book-title {
  position: relative;
  font-size: 7.6cqh;
  font-weight: 800;
  line-height: 0.95;
  letter-spacing: -0.02em;
  text-transform: uppercase;
  overflow-wrap: anywhere;
}

.ea-book-byline {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  font-size: 2.7cqh;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.ea-book-art {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border-radius: inherit;
}

.ea-book-caption {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 8px;
}

.ea-book-label {
  margin-right: auto;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
}

.ea-book-controls {
  display: flex;
  align-items: center;
  gap: 0;
}

.ea-book-ctrl {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--color-ea-ink);
  transition:
    background-color 0.25s ease,
    transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

@media (hover: hover) {
  .ea-book-ctrl:not(:disabled):hover {
    background: color-mix(in srgb, var(--color-ea-ink) 9%, transparent);
  }
}

.ea-book-ctrl:not(:disabled):active {
  background: color-mix(in srgb, var(--color-ea-ink) 15%, transparent);
  transform: scale(0.94);
}

.ea-book-ctrl:focus-visible {
  outline: 2px solid var(--color-ea-accent);
  outline-offset: 0;
}

.ea-book-ctrl:disabled {
  opacity: 0.35;
}

.ea-book-arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  text-decoration: none;
}

.ea-book-arrow .ea-cta-mark {
  --ea-cta-mark: 30px;
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.ea-book-arrow .ea-cta-arrow {
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

@media (hover: hover) {
  .ea-book-arrow:hover .ea-cta-mark {
    transform: scale(1.08);
  }
  .ea-book-arrow:hover .ea-cta-arrow-out {
    transform: translate(160%, -160%);
  }
  .ea-book-arrow:hover .ea-cta-arrow-in {
    transform: translate(0, 0);
  }
}

.ea-book-arrow:focus-visible {
  outline: 2px solid var(--color-ea-accent);
  outline-offset: 0;
  border-radius: 50%;
}

.ea-book-arrow:focus-visible .ea-cta-arrow-out {
  transform: translate(160%, -160%);
}

.ea-book-arrow:focus-visible .ea-cta-arrow-in {
  transform: translate(0, 0);
}

/* ---------- wide poster composition ---------- */

@media (min-width: 1024px) and (min-aspect-ratio: 5 / 4) {
  .ea-hero {
    display: grid;
    grid-template-rows: auto 1fr;
  }

  .ea-stage {
    position: relative;
    min-height: calc(var(--ea-w) * 640 / 1280 + 24px);
    padding: 0;
  }

  .ea-canvas {
    --ea-u: max(min(100cqw / 1280, (100cqh - 24px) / 655), 100cqw / 1500);
    --ea-slack: max(0px, 100cqh - 690 * var(--ea-u));
    --ea-top: calc(22 * var(--ea-u) + var(--ea-slack) * 0.25);
    --ea-first-size: calc(182 * var(--ea-u));
    --ea-last-size: calc(132 * var(--ea-u));
    --ea-first-bottom: calc(var(--ea-top) + 132 * var(--ea-u));
    --ea-last-top: calc(var(--ea-first-bottom) + 22 * var(--ea-u));
    --ea-last-base: calc(var(--ea-last-top) + 96 * var(--ea-u));
    --ea-band: calc(var(--ea-last-base) + 46 * var(--ea-u));
    position: absolute;
    inset: 0;
    display: block;
    container-type: size;
  }

  .ea-figure {
    display: contents;
  }

  .ea-layer {
    position: absolute;
    inset: 0;
    display: block;
    pointer-events: none;
  }

  .ea-layer-name {
    z-index: 0;
  }

  .ea-layer-portrait {
    z-index: 2;
  }

  /* The originals are masked to everything outside the spotlight and the ink twins to the inside */
  .ea-layer-base {
    --ea-spot: radial-gradient(
      circle var(--ea-spot-r, 0px) at var(--ea-spot-x, 0px) var(--ea-spot-y, 0px),
      transparent calc(var(--ea-spot-r, 0px) - 1px),
      #000 calc(var(--ea-spot-r, 0px) + 1px)
    );
    mask-image: var(--ea-spot);
    -webkit-mask-image: var(--ea-spot);
  }

  .ea-layer-ink {
    --ea-spot: radial-gradient(
      circle var(--ea-spot-r, 0px) at var(--ea-spot-x, 0px) var(--ea-spot-y, 0px),
      #000 calc(var(--ea-spot-r, 0px) + 1px),
      transparent calc(var(--ea-spot-r, 0px) + 2px)
    );
    mask-image: var(--ea-spot);
    -webkit-mask-image: var(--ea-spot);
  }

  .ea-figure::after {
    display: none;
  }

  .ea-letter-mask {
    clip-path: inset(0.06em -0.25em 0.02em -0.25em);
  }

  .ea-name {
    position: static;
    display: block;
    line-height: 1;
  }

  .ea-name-first,
  .ea-name-last {
    position: absolute;
    display: block;
    white-space: nowrap;
    margin: 0;
  }

  .ea-name-first {
    top: calc(var(--ea-top) - 0.12em);
    left: -0.02em;
    font-size: var(--ea-first-size);
  }

  .ea-name-last {
    top: calc(var(--ea-last-top) - 0.12em);
    right: -0.02em;
    font-size: var(--ea-last-size);
  }

  .ea-portrait {
    position: absolute;
    z-index: 2;
    top: calc(var(--ea-top) + 40 * var(--ea-u));
    right: auto;
    bottom: auto;
    left: calc(100% - 430 * var(--ea-u));
    width: auto;
    height: calc(100% - var(--ea-top) - 40 * var(--ea-u));
    max-width: none;
    margin: 0;
    border-radius: 0;
    box-shadow: none;
    object-fit: contain;
  }

  .ea-intro {
    position: absolute;
    z-index: 3;
    top: var(--ea-band);
    left: 0;
    width: calc(250 * var(--ea-u));
  }

  .ea-intro-roles {
    gap: 0.3em 0.55em;
    font-size: max(10px, 11 * var(--ea-u));
    letter-spacing: 0.15em;
    margin-bottom: calc(18 * var(--ea-u));
  }

  .ea-intro-headline {
    font-size: max(19px, 26 * var(--ea-u));
    line-height: 1.12;
    margin-bottom: calc(22 * var(--ea-u));
  }

  .ea-intro-rule {
    width: calc(52 * var(--ea-u));
    margin-bottom: calc(22 * var(--ea-u));
  }

  .ea-intro-description {
    max-width: calc(240 * var(--ea-u));
    font-size: max(14px, 15.5 * var(--ea-u));
    line-height: 1.6;
  }

  .ea-book {
    position: absolute;
    z-index: 1;
    top: var(--ea-band);
    left: calc(340 * var(--ea-u));
    width: calc(344 * var(--ea-u));
  }

  .ea-book-frame {
    height: calc(200 * var(--ea-u));
    aspect-ratio: auto;
    border-radius: calc(12 * var(--ea-u));
  }

  .ea-book-caption {
    gap: calc(4 * var(--ea-u));
    margin-top: calc(6 * var(--ea-u));
  }

  .ea-book-label {
    font-size: max(12px, 14 * var(--ea-u));
  }

  .ea-socials {
    position: absolute;
    z-index: 3;
    left: 0;
    top: auto;
    bottom: calc(28 * var(--ea-u));
    width: calc(100% - 450 * var(--ea-u));
    gap: calc(6 * var(--ea-u)) calc(8 * var(--ea-u));
    font-size: max(13px, 13 * var(--ea-u));
  }
}

@media (prefers-reduced-motion: reduce) {
  .ea-roll > span {
    transition: none;
  }
  .ea-link::after {
    transition: none;
  }
  .ea-book-pause {
    display: none;
  }
}
`
