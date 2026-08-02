'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
// Removed react-webcam
import { motion, AnimatePresence } from 'framer-motion'
import { usePhotoboothStore, layoutPhotoCount, buildCssFilter, type CapturedPhoto, type StripLayout } from '@/lib/store'
import { useCursor } from '@/components/layout/CustomCursor'
import { useRouter } from 'next/navigation'
import { Camera, FlipHorizontal, ChevronRight, Trash2, CheckCircle2, Palette } from 'lucide-react'

// ── Countdown ────────────────────────────────────────────────────────────────
function Countdown({ seconds, onDone }: { seconds: number; onDone: () => void }) {
  const [n, setN] = useState(seconds)
  const [key, setKey] = useState(0)

  useEffect(() => {
    if (n <= 0) { onDone(); return }
    const t = setTimeout(() => { setN(n - 1); setKey(k => k + 1) }, 1000)
    return () => clearTimeout(t)
  }, [n, onDone])

  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 30,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(0,0,0,0.45)', pointerEvents: 'none',
    }}>
      <AnimatePresence mode="wait">
        <motion.div key={key}
          initial={{ scale: 1.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.5, opacity: 0 }}
          transition={{ duration: 0.35 }}
          style={{
            fontSize: 120, fontWeight: 700, color: '#e8a020',
            textShadow: '0 0 40px rgba(232,160,32,0.6)',
            fontFamily: "'Playfair Display', serif", lineHeight: 1,
          }}>
          {n}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function Flash({ visible }: { visible: boolean }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div initial={{ opacity: 1 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
          style={{ position: 'absolute', inset: 0, background: '#fff', zIndex: 40, pointerEvents: 'none' }} />
      )}
    </AnimatePresence>
  )
}

const LAYOUTS: { id: StripLayout; label: string; count: number }[] = [
  { id: '1x4', label: '1 × 4', count: 4 },
  { id: '2x2', label: '2 × 2', count: 4 },
  { id: '1x3', label: '1 × 3', count: 3 },
  { id: '3x3', label: '3 × 3', count: 9 },
]

export default function CameraPage() {
  const { setCursorState } = useCursor()
  const router = useRouter()
  const {
    layout, setLayout,
    filterSettings, mirrorMode, countdownSeconds,
    photos, addPhoto, removePhoto, replacePhoto,
    setMirrorMode, setCountdown, setStep,
    retakePhotoId, setRetakePhotoId
  } = usePhotoboothStore()

  // Default layout if none chosen yet
  const activeLayout: StripLayout = layout ?? '1x4'
  const target = layoutPhotoCount[activeLayout]
  const done = photos.length >= target

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const [frameUrl, setFrameUrl] = useState<string | null>(null)
  const [permitted, setPermitted] = useState<boolean | null>(true)
  const [counting, setCounting] = useState(false)
  const [flash, setFlash] = useState(false)

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8080')
    ws.binaryType = 'blob'
    ws.onmessage = (event) => {
      const url = URL.createObjectURL(event.data)
      setFrameUrl(prev => {
        if (prev) URL.revokeObjectURL(prev)
        return url
      })
    }
    return () => {
      ws.close()
    }
  }, [])

  const capture = useCallback(() => {
    const canvas = canvasRef.current
    const img = imgRef.current
    if (!canvas || !img || !img.src) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    canvas.width = img.naturalWidth || 640
    canvas.height = img.naturalHeight || 480
    if (mirrorMode) {
      ctx.translate(canvas.width, 0)
      ctx.scale(-1, 1)
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    const src = canvas.toDataURL('image/jpeg', 0.9)

    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.type = 'square'
      osc.frequency.setValueAtTime(800, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.1)
      gain.gain.setValueAtTime(0.3, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1)
      osc.start(ctx.currentTime)
      osc.stop(ctx.currentTime + 0.1)
    } catch(e) {}

    setFlash(true)
    setTimeout(() => setFlash(false), 500)
    const photo: CapturedPhoto = {
      id: retakePhotoId ? retakePhotoId : `photo-${Date.now()}`,
      dataUrl: src,
      filterSettings: { ...filterSettings },
      timestamp: Date.now(),
    }
    
    if (retakePhotoId) {
      replacePhoto(retakePhotoId, photo)
      setRetakePhotoId(null)
      router.push('/editor')
    } else {
      addPhoto(photo)
    }
  }, [filterSettings, addPhoto, retakePhotoId, replacePhoto, setRetakePhotoId, router, mirrorMode])

  const startCountdown = () => {
    if ((done && !retakePhotoId) || counting) return
    setCounting(true)
  }

  const onCountdownDone = useCallback(() => {
    setCounting(false)
    capture()
  }, [capture])

  const cssFilter = buildCssFilter(filterSettings)

  // Permission denied
  if (permitted === false) {
    return (
      <div style={{ minHeight: '100svh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 20, padding: 32, textAlign: 'center' }}>
        <div style={{ fontSize: 64 }}>📷</div>
        <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, color: 'var(--text-primary)' }}>Camera Access Denied</h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: 400, lineHeight: 1.7 }}>
          ECHOSnap needs camera access. Please allow it in your browser settings and reload.
        </p>
        <button onClick={() => window.location.reload()}
          style={{ padding: '12px 28px', background: '#e8a020', color: '#000', borderRadius: 8, border: 'none', fontWeight: 600, cursor: 'pointer' }}>
          Retry
        </button>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100svh', paddingTop: 64, background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>

      {/* ── Top bar: layout picker + progress ── */}
      <div style={{
        padding: '10px 20px', borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16,
        background: 'var(--bg-secondary)', flexWrap: 'wrap',
      }}>
        {/* Layout tabs */}
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', opacity: retakePhotoId ? 0.5 : 1, pointerEvents: retakePhotoId ? 'none' : 'auto' }}>
          <span className="label-text" style={{ marginRight: 8 }}>Layout</span>
          {LAYOUTS.map(({ id, label, count }) => (
            <button key={id}
              onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
              onClick={() => {
                setLayout(id)
                // If switching to smaller layout, trim excess photos
              }}
              style={{
                padding: '5px 14px', borderRadius: 20, fontSize: 12, fontWeight: 500,
                border: `1px solid ${activeLayout === id ? '#e8a020' : 'var(--border)'}`,
                background: activeLayout === id ? 'rgba(232,160,32,0.12)' : 'var(--bg-card)',
                color: activeLayout === id ? '#e8a020' : 'var(--text-secondary)',
                cursor: 'none', transition: 'all 150ms',
              }}>
              {label} <span style={{ opacity: 0.6, fontSize: 10 }}>({count})</span>
            </button>
          ))}
        </div>

        {/* Shot progress */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="label-text">
            {retakePhotoId ? 'Retaking 1 shot' : `${photos.length} / ${target} shots`}
          </span>
          {!retakePhotoId && (
            <div style={{ display: 'flex', gap: 4 }}>
              {[...Array(target)].map((_, i) => (
                <div key={i} style={{
                  width: 20, height: 5, borderRadius: 3,
                  background: i < photos.length ? '#e8a020' : 'var(--bg-tertiary)',
                  transition: 'background 300ms',
                }} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Main content: camera + thumbnails ── */}
      <div style={{ flex: 1, display: 'flex', gap: 0, overflow: 'hidden', minHeight: 0 }}>

        {/* Camera */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '12px 16px', gap: 10, minHeight: 0 }}>

          {/* Preview */}
          <div style={{
            flex: 1, position: 'relative', borderRadius: 14, overflow: 'hidden',
            background: '#000', minHeight: 0, aspectRatio: '4/3', margin: '0 auto',
            maxHeight: '100%',
          }}>
            {permitted !== null && frameUrl ? (
              <>
                <img ref={imgRef} src={frameUrl} alt="ESP32 Stream"
                  style={{
                    position: 'absolute', top: 0, left: 0,
                    width: '100%', height: '100%', objectFit: 'cover',
                    filter: cssFilter,
                    transform: mirrorMode ? 'scaleX(-1)' : 'none',
                  }} />
                <canvas ref={canvasRef} style={{ display: 'none' }} />
              </>
            ) : (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                Waiting for ESP32 stream...
              </div>
            )}

            {/* Grid overlay */}
            <div style={{ position: 'absolute', inset: 0, zIndex: 10, pointerEvents: 'none' }}>
              <div style={{ position: 'absolute', left: '33.3%', top: 0, bottom: 0, width: 1, background: 'rgba(255,255,255,0.08)' }} />
              <div style={{ position: 'absolute', left: '66.6%', top: 0, bottom: 0, width: 1, background: 'rgba(255,255,255,0.08)' }} />
              <div style={{ position: 'absolute', top: '33.3%', left: 0, right: 0, height: 1, background: 'rgba(255,255,255,0.08)' }} />
              <div style={{ position: 'absolute', top: '66.6%', left: 0, right: 0, height: 1, background: 'rgba(255,255,255,0.08)' }} />
            </div>

            {/* Vignette */}
            <div style={{
              position: 'absolute', inset: 0, zIndex: 11, pointerEvents: 'none',
              background: 'radial-gradient(ellipse at center, transparent 62%, rgba(0,0,0,0.38) 100%)',
            }} />

            {/* Hint badge */}
            {!done && (
              <div style={{
                position: 'absolute', bottom: 14, left: '50%', transform: 'translateX(-50%)', zIndex: 12,
                background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255,255,255,0.12)', borderRadius: 20,
                padding: '6px 14px', fontSize: 11, color: 'rgba(255,255,255,0.7)', whiteSpace: 'nowrap',
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <Palette size={13} style={{ opacity: 0.8 }} /> Filters, stickers & backgrounds — after shooting
              </div>
            )}

            {/* Countdown */}
            {counting && <Countdown seconds={countdownSeconds} onDone={onCountdownDone} />}
            <Flash visible={flash} />

            {/* Done overlay */}
            {done && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                style={{
                  position: 'absolute', inset: 0, zIndex: 35,
                  background: 'rgba(0,0,0,0.75)', display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', gap: 18,
                }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CheckCircle2 size={64} color="#4ade80" strokeWidth={1.5} />
                </div>
                <p style={{ color: '#fff', fontSize: 18, fontWeight: 600, fontFamily: "'Playfair Display',serif" }}>
                  All {target} shots done!
                </p>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13, maxWidth: 280, textAlign: 'center' }}>
                  Now choose your filters, frame & background in the editor.
                </p>
                <button onClick={() => { setStep(5); router.push('/editor') }}
                  style={{
                    padding: '13px 36px', background: '#e8a020', color: '#000',
                    borderRadius: 8, border: 'none', fontWeight: 700, fontSize: 16, cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: 8,
                  }}>
                  Edit & Decorate <ChevronRight size={18} />
                </button>
              </motion.div>
            )}
          </div>

          {/* Shutter controls */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, padding: '4px 0' }}>
            {/* Countdown selector */}
            <div style={{ display: 'flex', gap: 4 }}>
              {[3, 5, 10].map(s => (
                <button key={s}
                  onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
                  onClick={() => setCountdown(s)}
                  style={{
                    width: 34, height: 34, borderRadius: 8, border: 'none', cursor: 'none',
                    fontSize: 11, fontWeight: 600,
                    background: countdownSeconds === s ? '#e8a020' : 'var(--bg-card)',
                    color: countdownSeconds === s ? '#000' : 'var(--text-secondary)',
                    transition: 'all 150ms',
                  }}>
                  {s}s
                </button>
              ))}
            </div>

            {/* Shutter */}
            <motion.button
              whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.92 }}
              onMouseEnter={() => setCursorState('capture')} onMouseLeave={() => setCursorState('default')}
              onClick={startCountdown}
              disabled={done || counting}
              style={{
                width: 68, height: 68, borderRadius: '50%',
                background: done || counting ? 'var(--bg-tertiary)' : '#e8a020',
                border: '4px solid rgba(232,160,32,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: done || counting ? 'not-allowed' : 'none',
                boxShadow: done || counting ? 'none' : '0 0 24px rgba(232,160,32,0.4)',
                transition: 'all 200ms',
              }}>
              <Camera size={26} color={done || counting ? 'var(--text-muted)' : '#000'} />
            </motion.button>

            {/* Mirror */}
            <button
              onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
              onClick={() => setMirrorMode(!mirrorMode)}
              style={{
                width: 38, height: 38, borderRadius: 8,
                border: `1px solid ${mirrorMode ? 'rgba(232,160,32,0.4)' : 'var(--border)'}`,
                background: mirrorMode ? 'rgba(232,160,32,0.08)' : 'var(--bg-card)',
                color: mirrorMode ? '#e8a020' : 'var(--text-secondary)',
                cursor: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
              <FlipHorizontal size={16} />
            </button>
          </div>
        </div>

        {/* ── Thumbnails sidebar ── */}
        <div style={{
          width: 110, borderLeft: '1px solid var(--border)', background: 'var(--bg-secondary)',
          display: 'flex', flexDirection: 'column', padding: 10, gap: 8, overflowY: 'auto',
        }}>
          <p className="label-text" style={{ marginBottom: 4, fontSize: 10 }}>Shots</p>
          {photos.map((photo, i) => (
            <div key={photo.id} style={{ position: 'relative' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.dataUrl} alt={`Shot ${i + 1}`}
                style={{
                  width: '100%', aspectRatio: '4/3', objectFit: 'cover',
                  borderRadius: 8, border: '1px solid var(--border)',
                  display: 'block',
                }} />
              <button
                onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
                onClick={() => removePhoto(photo.id)}
                style={{
                  position: 'absolute', top: -4, right: -4, width: 18, height: 18,
                  background: 'rgba(0,0,0,0.8)', color: '#e8a020', border: '1px solid rgba(232,160,32,0.3)',
                  borderRadius: '50%', fontSize: 10, cursor: 'none',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700,
                }}>×</button>
              <span style={{ fontSize: 9, color: 'var(--text-muted)', display: 'block', textAlign: 'center', marginTop: 3 }}>
                #{i + 1}
              </span>
            </div>
          ))}
          {/* Empty slots */}
          {[...Array(Math.max(0, target - photos.length))].map((_, i) => (
            <div key={`slot-${i}`} style={{
              width: '100%', aspectRatio: '4/3', borderRadius: 8,
              border: '1px dashed var(--border)', background: 'var(--bg-tertiary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--text-muted)', fontSize: 16,
            }}>+</div>
          ))}

          {/* Go to editor early */}
          {photos.length > 0 && !done && (
            <button
              onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
              onClick={() => { setStep(5); router.push('/editor') }}
              style={{
                marginTop: 'auto', padding: '8px 4px', background: 'none',
                border: '1px solid var(--border)', borderRadius: 8,
                color: 'var(--text-muted)', fontSize: 10, cursor: 'none',
                letterSpacing: '0.04em',
              }}>
              Edit early
            </button>
          )}
          {done && (
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
              onMouseEnter={() => setCursorState('feature')} onMouseLeave={() => setCursorState('default')}
              onClick={() => { setStep(5); router.push('/editor') }}
              style={{
                marginTop: 'auto', padding: '10px 6px', background: '#e8a020', color: '#000',
                border: 'none', borderRadius: 8, fontWeight: 700, fontSize: 11, cursor: 'none',
              }}>
              Edit →
            </motion.button>
          )}
        </div>
      </div>
    </div>
  )
}
