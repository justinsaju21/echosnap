'use client'

import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { usePhotoboothStore, type Experience } from '@/lib/store'
import { useCursor } from '@/components/layout/CustomCursor'
import { Aperture, Film, Zap, Globe, Laugh } from 'lucide-react'

const EXPERIENCES: {
  id: Experience
  label: string
  emoji: string
  icon: React.ElementType
  desc: string
  accent: string
  defaults: string
}[] = [
  {
    id: 'classic',
    label: 'Classic',
    emoji: '🤍',
    icon: Aperture,
    desc: 'Natural colors, crisp whites, timeless elegance.',
    accent: '#ffffff',
    defaults: 'Original filter · White border',
  },
  {
    id: 'vintage',
    label: 'Vintage',
    emoji: '🎞',
    icon: Film,
    desc: 'Film grain, sepia warmth, and dusty analog magic.',
    accent: '#c8a96e',
    defaults: 'Sepia/Film filter · Cream border',
  },
  {
    id: 'neon',
    label: 'Neon',
    emoji: '⚡',
    icon: Zap,
    desc: 'Purple glow, RGB vibes, electric energy.',
    accent: '#a855f7',
    defaults: 'Glow filter · Dark neon border',
  },
  {
    id: 'travel',
    label: 'Travel',
    emoji: '✈️',
    icon: Globe,
    desc: 'Airport lounges, train stations, wanderlust aesthetics.',
    accent: '#38bdf8',
    defaults: 'Bright filter · Blue border',
  },
  {
    id: 'funny',
    label: 'Funny',
    emoji: '😂',
    icon: Laugh,
    desc: 'Meme stickers, comic colors, zero filter on the chaos.',
    accent: '#f97316',
    defaults: 'HDR filter · Colorful border',
  },
]

export default function ExperiencePage() {
  const { setCursorState } = useCursor()
  const router = useRouter()
  const { experience, setExperience, setStep } = usePhotoboothStore()

  const handleSelect = (id: Experience) => {
    setExperience(id)
    setStep(1)
  }

  const handleNext = () => {
    if (!experience) return
    router.push('/layout-picker')
  }

  return (
    <div style={{ minHeight: '100svh', paddingTop: 80, paddingBottom: 60 }}>
      {/* Header */}
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '48px 32px 40px', textAlign: 'center' }}>
        {/* Step dots */}
        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginBottom: 32 }}>
          {['Experience','Layout','Theme','Camera','Editor','Preview','Download'].map((s, i) => (
            <div key={s} className={`step-dot ${i === 0 ? 'active' : ''}`} title={s} />
          ))}
        </div>

        <motion.p className="label-text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: 12 }}>
          Step 1 of 7
        </motion.p>
        <motion.h1 className="font-display"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          style={{ fontSize: 'clamp(32px, 5vw, 60px)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>
          Choose your Experience
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
          style={{ fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          Each experience sets the default vibe — filters, frame, and mood. You can always fine-tune later.
        </motion.p>
      </div>

      {/* Cards */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
          {EXPERIENCES.map(({ id, label, icon: Icon, desc, accent, defaults, emoji }, i) => {
            const selected = experience === id
            return (
              <motion.button key={id}
                initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: i * 0.08 }}
                onClick={() => handleSelect(id)}
                onMouseEnter={() => setCursorState('link')}
                onMouseLeave={() => setCursorState('default')}
                className={`selection-card ${selected ? 'selected' : ''}`}
                style={{
                  padding: '32px 24px', textAlign: 'left', cursor: 'none',
                  display: 'flex', flexDirection: 'column', gap: 16,
                  background: selected ? `color-mix(in srgb, ${accent}18, var(--bg-card))` : 'var(--bg-card)',
                  borderColor: selected ? accent : 'var(--border)',
                  boxShadow: selected ? `0 0 0 1px ${accent}40, 0 8px 32px ${accent}18` : 'none',
                  transition: 'all 220ms cubic-bezier(0.22,1,0.36,1)',
                  width: '100%', border: `1px solid ${selected ? accent : 'var(--border)'}`,
                  borderRadius: 16,
                }}>
                {/* Icon */}
                <div style={{
                  width: 52, height: 52, borderRadius: 14,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: selected ? `${accent}22` : 'var(--bg-tertiary)',
                  color: selected ? accent : 'var(--text-secondary)',
                  transition: 'all 220ms',
                }}>
                  <Icon size={24} />
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <span style={{ fontSize: 20 }}>{emoji}</span>
                    <span style={{ fontSize: 17, fontWeight: 600, color: 'var(--text-primary)' }}>{label}</span>
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 12 }}>{desc}</p>
                  <p style={{ fontSize: 11, color: selected ? accent : 'var(--text-muted)', letterSpacing: '0.06em', fontWeight: 500 }}>
                    {defaults}
                  </p>
                </div>

                {selected && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                    style={{
                      position: 'absolute', top: 14, right: 14, width: 22, height: 22,
                      borderRadius: '50%', background: accent,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, color: '#000', fontWeight: 700,
                    }}>✓</motion.div>
                )}
              </motion.button>
            )
          })}
        </div>

        {/* Next */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          style={{ display: 'flex', justifyContent: 'center', marginTop: 48, gap: 12 }}>
          <button
            onMouseEnter={() => setCursorState('link')}
            onMouseLeave={() => setCursorState('default')}
            onClick={() => router.push('/')}
            style={{
              padding: '14px 28px', background: 'none', border: '1px solid var(--border)',
              borderRadius: 8, fontSize: 14, color: 'var(--text-secondary)', cursor: 'none',
              transition: 'border-color 150ms',
            }}>
            ← Back
          </button>
          <motion.button
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onMouseEnter={() => setCursorState('feature')}
            onMouseLeave={() => setCursorState('default')}
            onClick={handleNext}
            disabled={!experience}
            style={{
              padding: '14px 40px', background: experience ? '#e8a020' : 'var(--bg-tertiary)',
              color: experience ? '#000' : 'var(--text-muted)',
              borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: experience ? 'none' : 'not-allowed',
              border: 'none', transition: 'all 200ms', letterSpacing: '0.04em',
            }}>
            Choose Layout →
          </motion.button>
        </motion.div>
      </div>
    </div>
  )
}
