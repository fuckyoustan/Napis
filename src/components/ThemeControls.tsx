'use client'

import { useEffect, useState } from 'react'
import { MoonIcon, SunIcon } from 'lucide-react'
import { cn } from '../lib/utils'

type Seed = 'sage' | 'terracotta' | 'cobalt'
type Mode = 'light' | 'dark'

const SEEDS: { id: Seed; label: string }[] = [
  { id: 'sage', label: 'Sage' },
  { id: 'terracotta', label: 'Terracotta' },
  { id: 'cobalt', label: 'Cobalt' },
]

const SURFACE: Record<Seed, Record<Mode, string>> = {
  sage: { light: '#F6FBF7', dark: '#111412' },
  terracotta: { light: '#FFF8F6', dark: '#151110' },
  cobalt: { light: '#F7F9FF', dark: '#111318' },
}

function isSeed(value: string | undefined): value is Seed {
  return value === 'sage' || value === 'terracotta' || value === 'cobalt'
}

function isMode(value: string | undefined): value is Mode {
  return value === 'light' || value === 'dark'
}

function store(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Storage can be unavailable in private contexts; the page still switches for this visit.
  }
}

export function ThemeControls({ className }: { className?: string }) {
  const [seed, setSeed] = useState<Seed>('sage')
  const [mode, setMode] = useState<Mode>('light')

  useEffect(() => {
    const root = document.documentElement
    if (isSeed(root.dataset.theme)) setSeed(root.dataset.theme)
    if (isMode(root.dataset.mode)) setMode(root.dataset.mode)
  }, [])

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', SURFACE[seed][mode])
  }, [seed, mode])

  const pickSeed = (next: Seed) => {
    setSeed(next)
    document.documentElement.dataset.theme = next
    store('navis-theme', next)
  }

  const toggleMode = () => {
    const next: Mode = mode === 'dark' ? 'light' : 'dark'
    setMode(next)
    document.documentElement.dataset.mode = next
    store('navis-mode', next)
  }

  return (
    <div className={cn('theme-controls', className)} role='group' aria-label='Display settings'>
      <div className='theme-seeds'>
        {SEEDS.map((item) => (
          <button
            key={item.id}
            type='button'
            className='theme-seed'
            data-seed={item.id}
            aria-label={`${item.label} palette`}
            aria-pressed={seed === item.id}
            onClick={() => pickSeed(item.id)}
          >
            <span className='theme-seed-dot' aria-hidden='true' />
          </button>
        ))}
      </div>
      <button
        type='button'
        className='theme-mode'
        aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        onClick={toggleMode}
      >
        {mode === 'dark' ? (
          <SunIcon size={18} strokeWidth={2} aria-hidden='true' />
        ) : (
          <MoonIcon size={18} strokeWidth={2} aria-hidden='true' />
        )}
      </button>
    </div>
  )
}
