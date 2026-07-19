'use client'

import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { usePhotoboothStore, type StripLayout, layoutPhotoCount } from '@/lib/store'
import { useCursor } from '@/components/layout/CustomCursor'

const LAYOUTS: { id: StripLayout; label: string; desc: string; preview: number[][] }[] = [
  {
    id: '1x4',
    label: '1 × 4',
    desc: 'Classic vertical strip — the iconic photo booth look.',
    preview: [[1], [2], [3], [4]],
  },
  {
    id: '2x2',
    label: '2 × 2',
    desc: 'Square grid — great for Instagram.',
    preview: [[1, 2], [3, 4]],
  },
  {
    id: '1x3',
    label: '1 × 3',
    desc: 'Short strip — quick 3-shot session.',
    preview: [[1], [2], [3]],
  },
  {
    id: '3x3',
    label: '3 × 3',
    desc: 'Full grid — capture every angle.',
    preview: [[1, 2, 3], [4, 5, 6], [7, 8, 9]],
  },
]

function StripPreview({ preview }: { preview: number[][] }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', gap: 4,
      padding: 10, background: 'var(--bg-tertiary)', borderRadius: 10,
      width: 'fit-content', margin: '0 auto',
    }}>
      {preview.map((row, ri) => (
        <div key={ri} style={{ display: 'flex', gap: 4 }}>
          {row.map((cell) => (
            <div key={cell} style={{
              width: 38, height: 38, borderRadius: 5,
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
            }} />
          ))}
        </div>
      ))}
    </div>
  )
}

export default function LayoutPickerPage() {
  const { setCursorState } = useCursor()
  const router = useRouter()
  const { layout, setLayout, setStep } = usePhotoboothStore()

  const handleSelect = (id: StripLayout) => {
    setLayout(id)
    setStep(2)
  }

  return (
    <div style={{ minHeight: '100svh', paddingTop: 80, paddingBottom: 60 }}>
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '48px 32px 40px', textAlign: 'center' }}>
        {/* Step dots */}
        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginBottom: 32 }}>
          {['Experience','Layout','Theme','Camera','Editor','Preview','Download'].map((s, i) => (
            <div key={s} className={`step-dot ${i === 1 ? 'active' : i < 1 ? 'done' : ''}`} title={s} />
          ))}
        </div>

        <motion.p className="label-text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: 12 }}>
          Step 2 of 7
        </motion.p>
        <motion.h1 className="font-display"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          style={{ fontSize: 'clamp(32px, 5vw, 60px)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>
          Choose a Strip Layout
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
          style={{ fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          This determines how many photos you&apos;ll capture and how they&apos;re arranged.
        </motion.p>
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 20 }}>
          {LAYOUTS.map(({ id, label, desc, preview }, i) => {
            const selected = layout === id
            const count = layoutPhotoCount[id]
            return (
              <motion.button key={id}
                initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: i * 0.08 }}
                onClick={() => handleSelect(id)}
                onMouseEnter={() => setCursorState('link')}
                onMouseLeave={() => setCursorState('default')}
                style={{
                  padding: '28px 20px', textAlign: 'center', cursor: 'none',
                  display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center',
                  background: selected ? 'rgba(232,160,32,0.06)' : 'var(--bg-card)',
                  border: `1px solid ${selected ? '#e8a020' : 'var(--border)'}`,
                  borderRadius: 16, width: '100%',
                  boxShadow: selected ? '0 0 0 1px rgba(232,160,32,0.4), 0 8px 32px rgba(232,160,32,0.12)' : 'none',
                  transition: 'all 220ms cubic-bezier(0.22,1,0.36,1)',
                }}>
                <StripPreview preview={preview} />
                <div>
                  <p style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>{label}</p>
                  <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{desc}</p>
                  <p style={{ fontSize: 11, marginTop: 8, color: selected ? '#e8a020' : 'var(--text-muted)', fontWeight: 500, letterSpacing: '0.06em' }}>
                    {count} photo{count > 1 ? 's' : ''}
                  </p>
                </div>
              </motion.button>
            )
          })}
        </div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          style={{ display: 'flex', justifyContent: 'center', marginTop: 48, gap: 12 }}>
          <button onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
            onClick={() => router.push('/experience')}
            style={{ padding: '14px 28px', background: 'none', border: '1px solid var(--border)', borderRadius: 8, fontSize: 14, color: 'var(--text-secondary)', cursor: 'none' }}>
            ← Back
          </button>
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onMouseEnter={() => setCursorState('feature')} onMouseLeave={() => setCursorState('default')}
            onClick={() => layout && router.push('/theme')}
            disabled={!layout}
            style={{
              padding: '14px 40px', background: layout ? '#e8a020' : 'var(--bg-tertiary)',
              color: layout ? '#000' : 'var(--text-muted)', borderRadius: 8, fontSize: 14,
              fontWeight: 600, cursor: layout ? 'none' : 'not-allowed', border: 'none',
              transition: 'all 200ms', letterSpacing: '0.04em',
            }}>
            Pick a Theme →
          </motion.button>
        </motion.div>
      </div>
    </div>
  )
}
