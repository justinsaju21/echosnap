'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Camera, Sparkles, Download, Layers } from 'lucide-react'
import { useCursor } from '@/components/layout/CustomCursor'
import { BubbleBackground } from '@/components/layout/BubbleBackground'

// Gradient photo-strip placeholder tiles (same masonry wall as Photography Platform)
const STRIP_COLORS = [
  'linear-gradient(135deg,#1a1a2e,#16213e)',
  'linear-gradient(135deg,#2d1b4e,#1a0a2e)',
  'linear-gradient(135deg,#0d2137,#0a1628)',
  'linear-gradient(135deg,#1e0a0a,#2d1010)',
  'linear-gradient(135deg,#0a1a0a,#0d2510)',
  'linear-gradient(135deg,#1a1205,#2a1e07)',
  'linear-gradient(135deg,#0d0d1a,#1a1a2e)',
  'linear-gradient(135deg,#1a0d20,#2a1535)',
  'linear-gradient(135deg,#0a1a1a,#0d2525)',
  'linear-gradient(135deg,#1f1008,#2e180c)',
  'linear-gradient(135deg,#080d1a,#0f1528)',
  'linear-gradient(135deg,#180820,#250d30)',
]

const FEATURES = [
  { icon: Camera, title: 'Live Camera Booth', desc: 'Capture photo strips right in your browser with real-time filters and effects.' },
  { icon: Sparkles, title: 'Creative Filters', desc: '16 cinematic presets — from Kodak film to dreamy glow — applied in real-time.' },
  { icon: Layers, title: 'Beautiful Themes', desc: 'Dozens of frame styles: solid, patterned, event-themed. Make it yours.' },
  { icon: Download, title: 'Instant Download', desc: 'Export your strip as high-resolution PNG, JPEG, or WebP in seconds.' },
]

export default function HomePage() {
  const { setCursorState } = useCursor()
  const { scrollY } = useScroll()
  const yParallax = useTransform(scrollY, [0, 1000], [0, 380])
  const [compatible, setCompatible] = useState<boolean | null>(null)

  useEffect(() => {
    setCompatible(!!navigator.mediaDevices?.getUserMedia)
  }, [])

  const wallTiles = [...STRIP_COLORS, ...STRIP_COLORS, ...STRIP_COLORS].slice(0, 30)

  return (
    <>
      {/* ── HERO ── */}
      <section style={{
        position: 'relative', height: '95svh',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden', background: 'var(--hero-bg)',
      }}>
        {/* Canvas Bubble Background */}
        <BubbleBackground />

        {/* Content */}
        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '0 32px', maxWidth: 900, marginTop: '-5svh' }}>
          <motion.h1 className="font-display"
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            style={{
              fontSize: 'clamp(48px, 7vw, 96px)', fontWeight: 700, lineHeight: 1.0,
              color: 'var(--text-primary)', marginBottom: 28, textShadow: 'var(--hero-text-shadow)',
            }}>
            ECHOSnap<br />
            <em style={{ color: '#e8a020', fontStyle: 'italic', fontSize: 'clamp(32px, 4vw, 56px)' }}>Shoot first, decorate later</em>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            style={{
              fontSize: 'clamp(16px, 2.2vw, 22px)', fontWeight: 400,
              color: 'var(--text-secondary)', lineHeight: 1.6,
              maxWidth: 540, margin: '0 auto 44px', textShadow: 'var(--hero-text-shadow)',
            }}>
            Open the camera, take your shots. Pick filters, frames, backdrops & stickers later.
          </motion.p>

          {/* Compat check */}
          {compatible === false && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{
                margin: '0 auto 24px', maxWidth: 400, padding: '10px 20px',
                background: 'rgba(220,60,60,0.12)', border: '1px solid rgba(220,60,60,0.3)',
                borderRadius: 8, fontSize: 13, color: '#f87171',
              }}>
              ⚠ Camera not supported in this browser. Try Chrome or Firefox.
            </motion.div>
          )}

          {/* CTAs */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
              <Link href="/camera"
                onMouseEnter={() => setCursorState('feature')}
                onMouseLeave={() => setCursorState('default')}
                style={{
                  padding: '16px 44px', background: '#e8a020', color: '#000',
                  borderRadius: 6, fontSize: 17, fontWeight: 600,
                  textDecoration: 'none', letterSpacing: '0.02em',
                  boxShadow: '0 4px 20px rgba(232,160,32,0.45)',
                  display: 'flex', alignItems: 'center', gap: 8,
                }}
              >
                <Camera size={18} /> Open Camera
              </Link>
            </motion.div>
            <Link href="/editor"
              onMouseEnter={() => setCursorState('link')}
              onMouseLeave={() => setCursorState('default')}
              style={{
                padding: '16px 40px', background: 'var(--hero-btn-bg)',
                backdropFilter: 'blur(8px)', color: 'var(--text-primary)',
                border: '1px solid var(--hero-btn-border)',
                borderRadius: 6, fontSize: 17, fontWeight: 500,
                textDecoration: 'none', transition: 'background 150ms',
              }}>
              Browse Editor
            </Link>
          </motion.div>
        </div>

        {/* Bottom arch — same signature as Photography Platform */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: 100, overflow: 'hidden', zIndex: 3, pointerEvents: 'none' }}>
          <div style={{
            position: 'absolute', top: 40, left: '-50%', width: '200%', height: 1000,
            borderRadius: '50%', background: 'var(--bg-primary)',
            borderTop: '4px solid var(--hero-arch-border)', boxShadow: 'var(--hero-arch-shadow)',
          }} />
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section style={{ padding: '100px 32px', maxWidth: 1200, margin: '0 auto' }}>
        <motion.p className="label-text" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
          style={{ marginBottom: 16, textAlign: 'center' }}>
          Everything in the booth
        </motion.p>
        <motion.h2 className="font-display"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          style={{
            textAlign: 'center', fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 700,
            color: 'var(--text-primary)', marginBottom: 72, lineHeight: 1.2,
          }}>
          Your pocket photo booth
        </motion.h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24 }}>
          {FEATURES.map(({ icon: Icon, title, desc }, i) => (
            <motion.div key={title}
              initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }}
              className="glass-card"
              style={{ padding: '36px 28px' }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(232,160,32,0.3)' }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--glass-border)' }}>
              <div style={{
                width: 48, height: 48, borderRadius: 12, display: 'flex', alignItems: 'center',
                justifyContent: 'center', background: 'rgba(232,160,32,0.12)',
                marginBottom: 20, color: '#e8a020',
              }}>
                <Icon size={22} />
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 10 }}>{title}</h3>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ padding: '80px 32px 120px', background: 'var(--bg-secondary)' }}>
        <div style={{ maxWidth: 800, margin: '0 auto', textAlign: 'center' }}>
          <motion.p className="label-text" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            style={{ marginBottom: 16 }}>How it works</motion.p>
          <motion.h2 className="font-display"
            initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            style={{ fontSize: 'clamp(26px, 3.5vw, 42px)', fontWeight: 700, marginBottom: 64, color: 'var(--text-primary)' }}>
            Four simple steps
          </motion.h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {[
              { n: '01', title: 'Open Camera', desc: 'Pick your strip layout (1×4, 2×2, 1×3, or 3×3) and start shooting immediately — no setup required.' },
              { n: '02', title: 'Decorate in the Editor', desc: 'Choose your frame theme, apply filters per-photo, add backdrop overlays, place stickers, and set the overall vibe.' },
              { n: '03', title: 'Preview', desc: 'See a pixel-accurate render of exactly what your strip will look like when downloaded.' },
              { n: '04', title: 'Download', desc: 'Export as PNG, JPEG, or WebP at 2× resolution — print-ready and instant.' },
            ].map(({ n, title, desc }, i) => (
              <motion.div key={n}
                initial={{ opacity: 0, x: i % 2 === 0 ? -24 : 24 }}
                whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                style={{
                  display: 'flex', gap: 28, alignItems: 'flex-start', textAlign: 'left',
                  padding: '28px 0', borderBottom: i < 3 ? '1px solid var(--border)' : 'none',
                }}>
                <span style={{
                  minWidth: 48, fontSize: 13, fontWeight: 600, color: '#e8a020',
                  letterSpacing: '0.08em', paddingTop: 4,
                }}>{n}</span>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>{title}</h3>
                  <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ delay: 0.4 }} style={{ marginTop: 56 }}>
            <Link href="/camera"
              onMouseEnter={() => setCursorState('feature')}
              onMouseLeave={() => setCursorState('default')}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 10,
                padding: '16px 44px', background: '#e8a020', color: '#000',
                borderRadius: 6, fontSize: 16, fontWeight: 600, textDecoration: 'none',
                boxShadow: '0 4px 20px rgba(232,160,32,0.4)', letterSpacing: '0.02em',
              }}>
              <Camera size={18} /> Open the Booth
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '32px', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: '0.08em', marginBottom: 12 }}>
          ECHOSnap — All processing is client-side. No data ever leaves your device.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 24, fontSize: 13 }}>
          <Link href="/privacy-policy" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Privacy Policy</Link>
          <Link href="/terms-of-service" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Terms of Service</Link>
        </div>
      </footer>
    </>
  )
}
