'use client'

import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { usePhotoboothStore } from '@/lib/store'
import { useCursor } from '@/components/layout/CustomCursor'
import { useState } from 'react'

type ThemeCategory = 'solid' | 'pattern' | 'event'

const THEMES: Record<ThemeCategory, { id: string; label: string; color?: string; pattern?: string }[]> = {
  solid: [
    { id: 'white', label: 'White', color: '#ffffff' },
    { id: 'black', label: 'Black', color: '#000000' },
    { id: 'pink', label: 'Pink', color: '#f9a8d4' },
    { id: 'blue', label: 'Blue', color: '#93c5fd' },
    { id: 'cream', label: 'Cream', color: '#fef3c7' },
    { id: 'brown', label: 'Brown', color: '#92400e' },
    { id: 'mint', label: 'Mint', color: '#6ee7b7' },
    { id: 'lavender', label: 'Lavender', color: '#c4b5fd' },
  ],
  pattern: [
    { id: 'flowers', label: 'Flowers', pattern: '🌸' },
    { id: 'stars', label: 'Stars', pattern: '⭐' },
    { id: 'clouds', label: 'Clouds', pattern: '☁️' },
    { id: 'cherry', label: 'Cherry', pattern: '🍒' },
    { id: 'hearts', label: 'Hearts', pattern: '❤️' },
    { id: 'polka', label: 'Polka Dots', pattern: '⚫' },
    { id: 'grid', label: 'Grid', pattern: '▦' },
    { id: 'minimal', label: 'Minimal', pattern: '—' },
  ],
  event: [
    { id: 'birthday', label: 'Birthday', pattern: '🎂' },
    { id: 'graduation', label: 'Graduation', pattern: '🎓' },
    { id: 'wedding', label: 'Wedding', pattern: '💍' },
    { id: 'christmas', label: 'Christmas', pattern: '🎄' },
    { id: 'halloween', label: 'Halloween', pattern: '🎃' },
    { id: 'diwali', label: 'Diwali', pattern: '🪔' },
    { id: 'college', label: 'College Fest', pattern: '🎉' },
    { id: 'newyear', label: 'New Year', pattern: '🥂' },
  ],
}

const CATEGORY_LABELS: Record<ThemeCategory, string> = {
  solid: 'Solid Colors',
  pattern: 'Patterns',
  event: 'Events',
}

function ThemePreview({ color, pattern }: { color?: string; pattern?: string }) {
  if (color) {
    return (
      <div style={{
        width: 48, height: 48, borderRadius: 8,
        background: color, flexShrink: 0,
        border: color === '#ffffff' ? '1px solid rgba(0,0,0,0.15)' : '1px solid rgba(255,255,255,0.1)',
      }} />
    )
  }
  return (
    <div style={{
      width: 48, height: 48, borderRadius: 8, flexShrink: 0,
      background: 'var(--bg-tertiary)', border: '1px solid var(--border)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22,
    }}>
      {pattern}
    </div>
  )
}

export default function ThemePage() {
  const { setCursorState } = useCursor()
  const router = useRouter()
  const { theme, setTheme, setStep } = usePhotoboothStore()
  const [category, setCategory] = useState<ThemeCategory>('solid')

  const handleSelect = (id: string) => {
    setTheme(id)
    setStep(3)
  }

  return (
    <div style={{ minHeight: '100svh', paddingTop: 80, paddingBottom: 60 }}>
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '48px 32px 36px', textAlign: 'center' }}>
        {/* Step dots */}
        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginBottom: 32 }}>
          {['Experience','Layout','Theme','Camera','Editor','Preview','Download'].map((s, i) => (
            <div key={s} className={`step-dot ${i === 2 ? 'active' : i < 2 ? 'done' : ''}`} title={s} />
          ))}
        </div>

        <motion.p className="label-text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: 12 }}>
          Step 3 of 7
        </motion.p>
        <motion.h1 className="font-display"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          style={{ fontSize: 'clamp(32px, 5vw, 60px)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>
          Choose a Frame Theme
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
          style={{ fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          This styles the border around your strip — not the photos themselves.
        </motion.p>
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px' }}>
        {/* Category tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 28, justifyContent: 'center' }}>
          {(Object.keys(THEMES) as ThemeCategory[]).map((cat) => (
            <button key={cat}
              onClick={() => setCategory(cat)}
              onMouseEnter={() => setCursorState('link')}
              onMouseLeave={() => setCursorState('default')}
              style={{
                padding: '8px 20px', borderRadius: 20, fontSize: 13, fontWeight: 500,
                cursor: 'none', border: 'none', transition: 'all 200ms',
                background: category === cat ? '#e8a020' : 'var(--bg-card)',
                color: category === cat ? '#000' : 'var(--text-secondary)',
                letterSpacing: '0.04em',
              }}>
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        {/* Grid */}
        <motion.div key={category} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14 }}>
            {THEMES[category].map(({ id, label, color, pattern }, i) => {
              const selected = theme === id
              return (
                <motion.button key={id}
                  initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: i * 0.04 }}
                  onClick={() => handleSelect(id)}
                  onMouseEnter={() => setCursorState('link')}
                  onMouseLeave={() => setCursorState('default')}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '16px 18px', background: selected ? 'rgba(232,160,32,0.06)' : 'var(--bg-card)',
                    border: `1px solid ${selected ? '#e8a020' : 'var(--border)'}`,
                    borderRadius: 12, cursor: 'none', textAlign: 'left', width: '100%',
                    boxShadow: selected ? '0 0 0 1px rgba(232,160,32,0.3)' : 'none',
                    transition: 'all 180ms',
                  }}>
                  <ThemePreview color={color} pattern={pattern} />
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 2 }}>{label}</p>
                    {selected && <p style={{ fontSize: 11, color: '#e8a020', fontWeight: 600 }}>Selected ✓</p>}
                  </div>
                </motion.button>
              )
            })}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          style={{ display: 'flex', justifyContent: 'center', marginTop: 44, gap: 12 }}>
          <button onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
            onClick={() => router.push('/layout-picker')}
            style={{ padding: '14px 28px', background: 'none', border: '1px solid var(--border)', borderRadius: 8, fontSize: 14, color: 'var(--text-secondary)', cursor: 'none' }}>
            ← Back
          </button>
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onMouseEnter={() => setCursorState('feature')} onMouseLeave={() => setCursorState('default')}
            onClick={() => theme && router.push('/camera')}
            disabled={!theme}
            style={{
              padding: '14px 40px', background: theme ? '#e8a020' : 'var(--bg-tertiary)',
              color: theme ? '#000' : 'var(--text-muted)', borderRadius: 8, fontSize: 14,
              fontWeight: 600, cursor: theme ? 'none' : 'not-allowed', border: 'none', transition: 'all 200ms',
            }}>
            Open Camera →
          </motion.button>
        </motion.div>
      </div>
    </div>
  )
}
