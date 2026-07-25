'use client'

import { useEffect, useRef, useCallback, useState } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { usePhotoboothStore, buildCssFilter, layoutPhotoCount } from '@/lib/store'
import { useCursor } from '@/components/layout/CustomCursor'
import { Download, RotateCcw, Mail } from 'lucide-react'
import { toast } from 'sonner'

const THEME_COLORS: Record<string, string> = {
  white: '#ffffff', black: '#000000', pink: '#f9a8d4', blue: '#93c5fd',
  cream: '#fef3c7', brown: '#92400e', mint: '#6ee7b7', lavender: '#c4b5fd',
  flowers: '#ffe4f0', stars: '#fef9c3', clouds: '#e0f2fe', cherry: '#fce7f3',
  hearts: '#fee2e2', polka: '#f5f5f5', grid: '#e5e7eb', minimal: '#fafafa',
  birthday: '#fef9c3', graduation: '#dbeafe', wedding: '#fdf4ff', christmas: '#dcfce7',
  halloween: '#fed7aa', diwali: '#fef3c3', college: '#f0fdf4', newyear: '#e0e7ff',
}

const THEME_GRADIENTS: Record<string, [string, string]> = {
  sunset: ['#f9a8d4', '#fde047'],
  ocean: ['#93c5fd', '#3b82f6'],
  forest: ['#a7f3d0', '#10b981'],
  midnight: ['#1e1b4b', '#312e81'],
  candy: ['#fbcfe8', '#c4b5fd'],
  aurora: ['#86efac', '#3b82f6'],
  peach: ['#fed7aa', '#f43f5e'],
  cyber: ['#fdf4ff', '#c026d3'],
}

const THEME_EMOJIS: Record<string, string> = {
  flowers: '🌸', stars: '⭐', clouds: '☁️', cherry: '🍒', hearts: '❤️', polka: '⚫',
  grid: '▦', birthday: '🎂', graduation: '🎓', wedding: '💍', christmas: '🎄',
  halloween: '🎃', diwali: '🪔', college: '🎉', newyear: '🥂',
}

function getLayoutGrid(layout: string): [number, number] {
  if (layout === '2x2') return [2, 2]
  if (layout === '3x3') return [3, 3]
  if (layout === '1x3') return [1, 3]
  return [1, 4]
}

const SCALE = 2 // 2× export resolution

export default function PreviewPage() {
  const { setCursorState } = useCursor()
  const router = useRouter()
  const { photos, layout, theme, stickers, filterSettings, photoFilters, caption, setStep, reset } = usePhotoboothStore()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const [format, setFormat] = useState<'png' | 'jpeg' | 'webp'>('png')
  const [downloading, setDownloading] = useState(false)
  const [emailAddress, setEmailAddress] = useState('')
  const [sendingEmail, setSendingEmail] = useState(false)

  const isGradient = theme ? !!THEME_GRADIENTS[theme] : false
  const frameColor = isGradient ? 'transparent' : (theme ? (THEME_COLORS[theme] ?? '#ffffff') : '#ffffff')
  const frameEmoji = theme ? (THEME_EMOJIS[theme] ?? '') : ''
  const [cols, rows] = layout ? getLayoutGrid(layout) : [1, 4]
  const count = layout ? layoutPhotoCount[layout as keyof typeof layoutPhotoCount] : 4

  const renderStrip = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || photos.length === 0) return

    const PAD = 28 * SCALE
    const CELL_W = 260 * SCALE
    const CELL_H = 195 * SCALE
    const GAP = 10 * SCALE
    const TITLE_H = 44 * SCALE

    canvas.width = PAD * 2 + cols * CELL_W + (cols - 1) * GAP
    canvas.height = PAD * 2 + rows * CELL_H + (rows - 1) * GAP + TITLE_H + PAD

    const ctx = canvas.getContext('2d')!
    
    if (isGradient && theme && THEME_GRADIENTS[theme]) {
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height)
      grad.addColorStop(0, THEME_GRADIENTS[theme][0])
      grad.addColorStop(1, THEME_GRADIENTS[theme][1])
      ctx.fillStyle = grad
    } else {
      ctx.fillStyle = frameColor
    }
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Emoji pattern
    if (frameEmoji) {
      ctx.font = `${20 * SCALE}px serif`
      ctx.globalAlpha = 0.18
      for (let y = 0; y < canvas.height; y += 32 * SCALE) {
        for (let x = 0; x < canvas.width; x += 32 * SCALE) {
          ctx.fillText(frameEmoji, x, y + 20 * SCALE)
        }
      }
      ctx.globalAlpha = 1
    }

    // Branding text
    const isBrightGradient = ['sunset', 'candy', 'aurora', 'peach', 'cyber'].includes(theme || '')
    const isBrightSolid = ['#ffffff','#fef3c7','#f5f5f5','#fafafa','#e0f2fe','#fce7f3','#fee2e2','#6ee7b7','#c4b5fd','#f9a8d4','#93c5fd','#dbeafe','#fdf4ff','#dcfce7','#fef9c3','#fed7aa'].includes(frameColor)
    const isBrightText = isBrightSolid || (isGradient && isBrightGradient)
    ctx.fillStyle = isBrightText ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.55)'
    ctx.font = `bold ${13 * SCALE}px 'Inter', sans-serif`
    ctx.textAlign = 'center'
    ctx.fillText(caption || 'ECHOSnap', canvas.width / 2, PAD + TITLE_H * 0.65)

    // Draw photos
    let loadedCount = 0
    photos.slice(0, count).forEach((photo, i) => {
      const col = i % cols
      const row = Math.floor(i / cols)
      const x = PAD + col * (CELL_W + GAP)
      const y = PAD + TITLE_H + row * (CELL_H + GAP)

      const img = new Image()
      img.onload = () => {
        ctx.save()
        // Rounded rect clip
        ctx.beginPath()
        const r = 6 * SCALE
        ctx.moveTo(x + r, y)
        ctx.lineTo(x + CELL_W - r, y)
        ctx.arcTo(x + CELL_W, y, x + CELL_W, y + r, r)
        ctx.lineTo(x + CELL_W, y + CELL_H - r)
        ctx.arcTo(x + CELL_W, y + CELL_H, x + CELL_W - r, y + CELL_H, r)
        ctx.lineTo(x + r, y + CELL_H)
        ctx.arcTo(x, y + CELL_H, x, y + CELL_H - r, r)
        ctx.lineTo(x, y + r)
        ctx.arcTo(x, y, x + r, y, r)
        ctx.closePath()
        ctx.clip()

        const perFilter = photoFilters[photo.id]
        ctx.filter = perFilter ? buildCssFilter({ ...filterSettings, preset: perFilter }) : buildCssFilter(filterSettings)
        ctx.drawImage(img, x, y, CELL_W, CELL_H)
        ctx.restore()

        loadedCount++
        if (loadedCount === Math.min(photos.length, count)) {
          // Draw stickers after all photos have loaded so they layer on top
          stickers.forEach(s => {
            const editorCanvasWidth = 24 * 2 + cols * 230 + (cols - 1) * 9
            const scaleRatio = canvas.width / editorCanvasWidth
            
            ctx.save()
            ctx.translate(s.x * canvas.width, s.y * canvas.height)
            ctx.rotate(((s.rotation ?? 0) * Math.PI) / 180)
            
            ctx.font = `${s.size * scaleRatio}px sans-serif`
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText(s.emoji, 0, 0)
            
            ctx.restore()
          })
          setReady(true)
        }
      }
      img.src = photo.dataUrl
    })
  }, [photos, cols, rows, count, frameColor, frameEmoji, stickers, filterSettings, photoFilters, caption])

  useEffect(() => { renderStrip() }, [renderStrip])

  const handleDownload = async () => {
    const canvas = canvasRef.current
    if (!canvas) return
    setDownloading(true)
    const mime = format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png'
    const quality = format === 'jpeg' ? 0.92 : 0.92
    canvas.toBlob((blob) => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `echosnap-strip-${Date.now()}.${format}`
      a.click()
      URL.revokeObjectURL(url)
      setDownloading(false)
    }, mime, quality)
  }

  const handleSendEmail = async () => {
    const canvas = canvasRef.current
    if (!canvas || !emailAddress) return
    setSendingEmail(true)
    try {
      const mime = format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png'
      const quality = format === 'jpeg' ? 0.92 : 0.92
      const dataUrl = canvas.toDataURL(mime, quality)
      
      const res = await fetch('/api/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailAddress, image: dataUrl, format }),
      })
      
      const data = await res.json()
      if (data.success) {
        toast.success('Strip sent to ' + emailAddress + '!')
        setEmailAddress('')
      } else {
        toast.error(data.error || 'Failed to send email')
      }
    } catch (err) {
      console.error(err)
      toast.error('Failed to send email')
    } finally {
      setSendingEmail(false)
    }
  }

  if (photos.length === 0) {
    return (
      <div style={{ minHeight: '100svh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 20 }}>
        <p style={{ color: 'var(--text-secondary)' }}>No photos to preview.</p>
        <button onClick={() => router.push('/camera')} style={{ padding: '12px 28px', background: '#e8a020', color: '#000', borderRadius: 8, border: 'none', fontWeight: 600, cursor: 'pointer' }}>
          Open Camera
        </button>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100svh', paddingTop: 80, paddingBottom: 80 }}>
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px' }}>
        {/* Step dots */}
        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginBottom: 32 }}>
          {['Experience','Layout','Theme','Camera','Editor','Preview','Download'].map((s, i) => (
            <div key={s} className={`step-dot ${i === 5 ? 'active' : i < 5 ? 'done' : ''}`} title={s} />
          ))}
        </div>

        <motion.h1 className="font-display"
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center', fontSize: 'clamp(28px, 4vw, 52px)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
          Your Strip is Ready
        </motion.h1>
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 48, fontSize: 15 }}>
          This is an exact preview of your download. Choose a format and save it.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
          {/* Canvas — pixel-accurate preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            style={{
              boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
              borderRadius: 16, overflow: 'hidden', maxWidth: '100%',
            }}>
            <canvas ref={canvasRef}
              style={{ display: 'block', maxWidth: '100%', maxHeight: '60vh', objectFit: 'contain' }} />
          </motion.div>

          {/* Controls */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="glass-card"
            style={{ padding: '28px 32px', width: '100%', maxWidth: 500 }}>
            {/* Format selector */}
            <p className="label-text" style={{ marginBottom: 14 }}>Export Format</p>
            <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
              {(['png', 'jpeg', 'webp'] as const).map((f) => (
                <button key={f}
                  onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
                  onClick={() => setFormat(f)}
                  style={{
                    flex: 1, padding: '10px 8px', borderRadius: 8, border: `1px solid ${format === f ? '#e8a020' : 'var(--border)'}`,
                    background: format === f ? 'rgba(232,160,32,0.1)' : 'var(--bg-card)',
                    color: format === f ? '#e8a020' : 'var(--text-secondary)',
                    fontSize: 13, fontWeight: 600, cursor: 'none', textTransform: 'uppercase', letterSpacing: '0.08em',
                    transition: 'all 150ms',
                  }}>
                  {f}
                </button>
              ))}
            </div>

            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20, lineHeight: 1.6 }}>
              {format === 'png' ? 'Best quality · Lossless · Largest file size' :
               format === 'jpeg' ? 'Great for sharing · Smaller file · Slight compression' :
               'Modern format · Best compression · Wide browser support'}
            </p>

            {/* Download button */}
            <motion.button
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onMouseEnter={() => setCursorState('feature')} onMouseLeave={() => setCursorState('default')}
              onClick={handleDownload}
              disabled={!ready || downloading || sendingEmail}
              style={{
                width: '100%', padding: '16px', background: '#e8a020', color: '#000',
                border: 'none', borderRadius: 10, fontSize: 16, fontWeight: 700,
                cursor: ready && !downloading && !sendingEmail ? 'none' : 'not-allowed',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                opacity: !ready ? 0.6 : 1, transition: 'all 200ms',
                marginBottom: 16,
              }}>
              <Download size={20} />
              {downloading ? 'Saving…' : ready ? `Download ${format.toUpperCase()}` : 'Rendering…'}
            </motion.button>

            {/* Email Form */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <p className="label-text" style={{ margin: 0 }}>Send to Email</p>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="email"
                  placeholder="hello@example.com"
                  value={emailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                  style={{
                    flex: 1, padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border)',
                    background: 'var(--bg-card)', color: 'var(--text-primary)',
                    fontSize: 14, outline: 'none', cursor: 'text'
                  }}
                />
                <button
                  onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
                  onClick={handleSendEmail}
                  disabled={!ready || sendingEmail || !emailAddress}
                  style={{
                    padding: '12px 24px', background: 'var(--bg-elevated)', color: 'var(--text-primary)',
                    border: '1px solid var(--border)', borderRadius: 8, fontSize: 14, fontWeight: 600,
                    cursor: ready && !sendingEmail && emailAddress ? 'none' : 'not-allowed',
                    opacity: (!ready || sendingEmail || !emailAddress) ? 0.6 : 1, transition: 'all 200ms',
                    display: 'flex', alignItems: 'center', gap: 8,
                  }}>
                  <Mail size={16} />
                  {sendingEmail ? 'Sending...' : 'Send'}
                </button>
              </div>
            </div>
          </motion.div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: 12 }}>
            <button onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
              onClick={() => router.push('/editor')}
              style={{ padding: '12px 24px', background: 'none', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13, color: 'var(--text-secondary)', cursor: 'none' }}>
              ← Back to Editor
            </button>
            <button onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
              onClick={() => { reset(); router.push('/') }}
              style={{
                padding: '12px 24px', background: 'none', border: '1px solid var(--border)',
                borderRadius: 8, fontSize: 13, color: 'var(--text-secondary)', cursor: 'none',
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
              <RotateCcw size={14} /> New Session
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
