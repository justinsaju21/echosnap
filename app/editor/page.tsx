'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import {
  usePhotoboothStore, buildCssFilter, layoutPhotoCount,
  type StripLayout, type Experience,
} from '@/lib/store'
import { useCursor } from '@/components/layout/CustomCursor'
import { RotateCcw, RotateCw, Move, ChevronRight, Layers, SlidersHorizontal, Image as ImgIcon, Smile, Aperture, Camera } from 'lucide-react'

// ── Constants ────────────────────────────────────────────────────────────────
const THEME_COLORS: Record<string, string> = {
  white: '#ffffff', black: '#1a1a1a', pink: '#f9a8d4', blue: '#93c5fd',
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
  birthday: '🎂', graduation: '🎓', wedding: '💍', christmas: '🎄',
  halloween: '🎃', diwali: '🪔', college: '🎉', newyear: '🥂',
}

const THEMES = {
  solid: [
    { id: 'white', label: 'White', color: '#ffffff' },
    { id: 'black', label: 'Black', color: '#1a1a1a' },
    { id: 'pink', label: 'Pink', color: '#f9a8d4' },
    { id: 'blue', label: 'Blue', color: '#93c5fd' },
    { id: 'cream', label: 'Cream', color: '#fef3c7' },
    { id: 'mint', label: 'Mint', color: '#6ee7b7' },
    { id: 'lavender', label: 'Lavender', color: '#c4b5fd' },
    { id: 'brown', label: 'Brown', color: '#92400e' },
  ],
  pattern: [
    { id: 'flowers', label: 'Flowers 🌸' },
    { id: 'stars', label: 'Stars ⭐' },
    { id: 'clouds', label: 'Clouds ☁️' },
    { id: 'cherry', label: 'Cherry 🍒' },
    { id: 'hearts', label: 'Hearts ❤️' },
    { id: 'polka', label: 'Polka ⚫' },
    { id: 'grid', label: 'Grid ▦' },
    { id: 'minimal', label: 'Minimal —' },
  ],
  event: [
    { id: 'birthday', label: 'Birthday 🎂' },
    { id: 'graduation', label: 'Graduation 🎓' },
    { id: 'wedding', label: 'Wedding 💍' },
    { id: 'christmas', label: 'Christmas 🎄' },
    { id: 'halloween', label: 'Halloween 🎃' },
    { id: 'diwali', label: 'Diwali 🪔' },
    { id: 'college', label: 'College Fest 🎉' },
    { id: 'newyear', label: 'New Year 🥂' },
  ],
  gradient: [
    { id: 'sunset', label: 'Sunset' },
    { id: 'ocean', label: 'Ocean' },
    { id: 'forest', label: 'Forest' },
    { id: 'midnight', label: 'Midnight' },
    { id: 'candy', label: 'Candy' },
    { id: 'aurora', label: 'Aurora' },
    { id: 'peach', label: 'Peach' },
    { id: 'cyber', label: 'Cyber' },
  ],
}

const PRESETS = [
  'original','bright','warm','cool','vintage','sepia',
  'bw','film','kodak','polaroid','cinematic','hdr','pastel','dream','noir','glow',
]

const STICKERS = ['🎩','😎','👑','🌟','❤️','🎉','🦋','🌈','🔥','💫','🎭','🤩','✨','🎪','🍭','💎','🫧','🌙']

const EXPERIENCES: { id: Experience; label: string; emoji: string; accent: string; preset: string }[] = [
  { id: 'classic',  label: 'Classic',  emoji: '🤍', accent: '#ffffff', preset: 'original' },
  { id: 'vintage',  label: 'Vintage',  emoji: '🎞', accent: '#c8a96e', preset: 'vintage' },
  { id: 'neon',     label: 'Neon',     emoji: '⚡', accent: '#a855f7', preset: 'glow' },
  { id: 'travel',   label: 'Travel',   emoji: '✈️', accent: '#38bdf8', preset: 'bright' },
  { id: 'funny',    label: 'Funny',    emoji: '😂', accent: '#f97316', preset: 'hdr' },
]

interface PlacedSticker { id: string; emoji: string; photoId: string; x: number; y: number; size: number }

function getLayoutGrid(layout: string): [number, number] {
  if (layout === '2x2') return [2, 2]
  if (layout === '3x3') return [3, 3]
  if (layout === '1x3') return [1, 3]
  return [1, 4]
}

type EditorTab = 'frame' | 'filters' | 'backdrop' | 'stickers' | 'vibe'

export default function EditorPage() {
  const { setCursorState } = useCursor()
  const router = useRouter()
  const {
    photos, layout, theme, experience, stickers, caption,
    filterSettings, setFilterSettings, setStickers, setCaption, setRetakePhotoId,
    photoFilters, setPhotoFilters,
    reorderPhotos, setTheme, setExperience, setStep,
  } = usePhotoboothStore()

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [rotations, setRotations] = useState<Record<string, number>>({})
  const [dragging, setDragging] = useState<number | null>(null)
  const [dragOver, setDragOver] = useState<number | null>(null)
  const [tab, setTab] = useState<EditorTab>('frame')
  const [themeCategory, setThemeCategory] = useState<'solid' | 'pattern' | 'event' | 'gradient'>('solid')
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null)
  const [backdrop, setBackdrop] = useState<string>('none')

  const activeLayout: StripLayout = layout ?? '1x4'
  const count = layoutPhotoCount[activeLayout]
  const isGradient = theme ? !!THEME_GRADIENTS[theme] : false
  const frameColor = isGradient ? 'transparent' : (theme ? (THEME_COLORS[theme] ?? '#ffffff') : '#ffffff')
  const frameEmoji = theme ? (THEME_EMOJIS[theme] ?? '') : ''
  const [cols, rows] = getLayoutGrid(activeLayout)

  // Backdrop overlay CSS
  const backdropOverlays: Record<string, string> = {
    none: 'none',
    warm: 'radial-gradient(ellipse, rgba(255,180,60,0.22) 0%, transparent 70%)',
    cool: 'radial-gradient(ellipse, rgba(60,120,255,0.18) 0%, transparent 70%)',
    pink: 'radial-gradient(ellipse, rgba(255,100,180,0.18) 0%, transparent 70%)',
    vignette: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.55) 100%)',
    golden: 'radial-gradient(ellipse, rgba(232,160,32,0.2) 0%, transparent 65%)',
    mist: 'radial-gradient(ellipse, rgba(255,255,255,0.12) 0%, transparent 70%)',
  }

  // Render canvas
  const renderStrip = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || photos.length === 0) return
    const PAD = 24
    const CELL_W = 230
    const CELL_H = 172
    const GAP = 9
    const TITLE_H = 36

    canvas.width = PAD * 2 + cols * CELL_W + (cols - 1) * GAP
    canvas.height = PAD * 2 + rows * CELL_H + (rows - 1) * GAP + TITLE_H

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

    if (frameEmoji) {
      ctx.font = '16px serif'
      ctx.globalAlpha = 0.22
      for (let y = 0; y < canvas.height; y += 28) {
        for (let x = 0; x < canvas.width; x += 28) {
          ctx.fillText(frameEmoji, x, y + 16)
        }
      }
      ctx.globalAlpha = 1
    }

    const isBrightGradient = ['sunset', 'candy', 'aurora', 'peach', 'cyber'].includes(theme || '')
    const isBrightSolid = ['#ffffff','#fef3c7','#f5f5f5','#fafafa','#e0f2fe','#fce7f3','#fee2e2','#6ee7b7','#c4b5fd','#f9a8d4','#93c5fd','#dbeafe','#fdf4ff','#dcfce7','#fef9c3','#fed7aa'].includes(frameColor)
    const isBrightText = isBrightSolid || (isGradient && isBrightGradient)
    ctx.fillStyle = isBrightText ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.5)'
    ctx.font = `bold 11px 'Inter', sans-serif`
    ctx.textAlign = 'center'
    ctx.fillText(caption || 'ECHOSnap', canvas.width / 2, PAD + TITLE_H * 0.7)

    photos.slice(0, count).forEach((photo, i) => {
      const col = i % cols
      const row = Math.floor(i / cols)
      const x = PAD + col * (CELL_W + GAP)
      const y = PAD + TITLE_H + row * (CELL_H + GAP)
      const img = new Image()
      img.onload = () => {
        ctx.save()
        ctx.translate(x + CELL_W / 2, y + CELL_H / 2)
        const rot = ((rotations[photo.id] ?? 0) * Math.PI) / 180
        ctx.rotate(rot)
        const perFilter = photoFilters[photo.id]
        ctx.filter = perFilter ? buildCssFilter({ ...filterSettings, preset: perFilter }) : buildCssFilter(filterSettings)
        ctx.drawImage(img, -CELL_W / 2, -CELL_H / 2, CELL_W, CELL_H)
        ctx.restore()
        ctx.strokeStyle = 'rgba(0,0,0,0.08)'
        ctx.lineWidth = 1
        ctx.strokeRect(x, y, CELL_W, CELL_H)
      }
      img.src = photo.dataUrl
    })
  }, [photos, cols, rows, count, frameColor, frameEmoji, rotations, photoFilters, theme, isGradient, filterSettings, caption])

  useEffect(() => { renderStrip() }, [renderStrip])

  const rotate = (id: string, delta: number) =>
    setRotations(prev => ({ ...prev, [id]: ((prev[id] ?? 0) + delta) % 360 }))

  const movePhoto = (from: number, to: number) => {
    const next = [...photos]
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    reorderPhotos(next)
  }

  const applyExperience = (exp: { id: Experience; preset: string }) => {
    setExperience(exp.id)
    setFilterSettings({ preset: exp.preset })
    // Apply same preset to all photos
    const newFilters: Record<string, string> = {}
    photos.forEach(p => { newFilters[p.id] = exp.preset })
    setPhotoFilters(newFilters)
  }

  if (photos.length === 0) {
    return (
      <div style={{ minHeight: '100svh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 20 }}>
        <div style={{ fontSize: 52 }}>📷</div>
        <p style={{ color: 'var(--text-secondary)', fontSize: 16 }}>No photos yet!</p>
        <button onClick={() => router.push('/camera')}
          style={{ padding: '12px 28px', background: '#e8a020', color: '#000', borderRadius: 8, border: 'none', fontWeight: 600, cursor: 'pointer' }}>
          Open Camera
        </button>
      </div>
    )
  }

  const TABS: { id: EditorTab; icon: React.ElementType; label: string }[] = [
    { id: 'frame', icon: Layers, label: 'Frame' },
    { id: 'filters', icon: SlidersHorizontal, label: 'Filters' },
    { id: 'backdrop', icon: ImgIcon, label: 'Backdrop' },
    { id: 'stickers', icon: Smile, label: 'Stickers' },
    { id: 'vibe', icon: Aperture, label: 'Vibe' },
  ]

  return (
    <div style={{ minHeight: '100svh', paddingTop: 64, background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '14px 24px', borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="font-display" style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
            Edit & Decorate
          </h1>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
            Choose your frame, filters, and background — then preview your strip.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
            onClick={() => router.push('/camera')}
            style={{ padding: '9px 18px', background: 'none', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13, color: 'var(--text-secondary)', cursor: 'none' }}>
            ← Reshoot
          </button>
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onMouseEnter={() => setCursorState('feature')} onMouseLeave={() => setCursorState('default')}
            onClick={() => { setStep(6); router.push('/preview') }}
            style={{ padding: '9px 22px', background: '#e8a020', color: '#000', border: 'none', borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: 'none', display: 'flex', alignItems: 'center', gap: 6 }}>
            Preview <ChevronRight size={14} />
          </motion.button>
        </div>
      </div>

      {/* Main layout */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 360px', overflow: 'hidden', minHeight: 0 }} className="editor-grid">

        {/* ── Left: Strip canvas + photo manager ── */}
        <div style={{ overflow: 'auto', padding: '24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, maxWidth: 900, margin: '0 auto' }} className="editor-inner">
            {/* Canvas */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <p className="label-text" style={{ margin: 0 }}>Strip Preview</p>
                <input 
                  type="text" 
                  maxLength={24}
                  placeholder="Event caption..." 
                  value={caption} 
                  onChange={e => setCaption(e.target.value)}
                  onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
                  style={{
                    background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 6,
                    padding: '4px 8px', fontSize: 11, color: 'var(--text-primary)', width: 140, outline: 'none'
                  }}
                />
              </div>
              <div style={{
                background: isGradient && theme && THEME_GRADIENTS[theme] 
                  ? `linear-gradient(to bottom, ${THEME_GRADIENTS[theme][0]}, ${THEME_GRADIENTS[theme][1]})` 
                  : frameColor,
                borderRadius: 14, padding: 10,
                boxShadow: '0 8px 40px rgba(0,0,0,0.35)', display: 'inline-block', maxWidth: '100%',
                position: 'relative',
              }}>
                <canvas ref={canvasRef} style={{ display: 'block', maxWidth: '100%', borderRadius: 6 }} />
                {/* Backdrop overlay on canvas preview */}
                {backdrop !== 'none' && (
                  <div style={{
                    position: 'absolute', inset: 10, borderRadius: 6, pointerEvents: 'none',
                    background: backdropOverlays[backdrop],
                  }} />
                )}
                {/* Draggable Stickers Overlay */}
                <div style={{ position: 'absolute', inset: 10, overflow: 'hidden', pointerEvents: 'none' }}>
                  {stickers.map(s => (
                    <motion.div
                      key={`${s.id}-${s.x.toFixed(2)}-${s.y.toFixed(2)}`}
                      drag
                      dragMomentum={false}
                      onDragEnd={(e, info) => {
                        const rect = canvasRef.current?.getBoundingClientRect()
                        if (!rect) return
                        const pctX = info.offset.x / rect.width
                        const pctY = info.offset.y / rect.height
                        setStickers(stickers.map(st => st.id === s.id ? { ...st, x: st.x + pctX, y: st.y + pctY } : st))
                      }}
                      onMouseEnter={() => setCursorState('capture')} onMouseLeave={() => setCursorState('default')}
                      style={{
                        position: 'absolute',
                        left: `${s.x * 100}%`,
                        top: `${s.y * 100}%`,
                        x: '-50%', y: '-50%', // center it
                        rotate: `${s.rotation ?? 0}deg`,
                        fontSize: s.size,
                        lineHeight: 1,
                        pointerEvents: 'auto',
                        cursor: 'none',
                        userSelect: 'none',
                      }}>
                      {s.emoji}
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            {/* Photo strip manager */}
            <div>
              <p className="label-text" style={{ marginBottom: 10 }}>Photos — drag to reorder</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {photos.slice(0, count).map((photo, i) => (
                  <motion.div key={photo.id} layout
                    draggable
                    onDragStart={() => setDragging(i)}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(i) }}
                    onDrop={() => {
                      if (dragging !== null && dragging !== i) movePhoto(dragging, i)
                      setDragging(null); setDragOver(null)
                    }}
                    onClick={() => setSelectedPhotoId(selectedPhotoId === photo.id ? null : photo.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px',
                      background: selectedPhotoId === photo.id ? 'rgba(232,160,32,0.08)' : (dragOver === i ? 'rgba(232,160,32,0.05)' : 'var(--bg-card)'),
                      border: `1px solid ${selectedPhotoId === photo.id ? '#e8a020' : (dragOver === i ? 'rgba(232,160,32,0.3)' : 'var(--border)')}`,
                      borderRadius: 10, cursor: 'grab', transition: 'all 150ms',
                    }}>
                    <Move size={12} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.dataUrl} alt="" style={{
                      width: 56, height: 42, objectFit: 'cover', borderRadius: 5,
                      filter: photoFilters[photo.id] ? buildCssFilter({ ...filterSettings, preset: photoFilters[photo.id] }) : buildCssFilter(filterSettings),
                      flexShrink: 0,
                    }} />
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', flex: 1 }}>
                      #{i + 1} {photoFilters[photo.id] && <span style={{ color: '#e8a020' }}>· {photoFilters[photo.id]}</span>}
                    </span>
                    <div style={{ display: 'flex', gap: 3 }}>
                      <button title="Rotate left"
                        onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
                        onClick={(e) => { e.stopPropagation(); rotate(photo.id, -90) }}
                        style={{ width: 26, height: 26, borderRadius: 5, border: '1px solid var(--border)', background: 'none', color: 'var(--text-secondary)', cursor: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <RotateCcw size={11} />
                      </button>
                      <button title="Rotate right"
                        onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
                        onClick={(e) => { e.stopPropagation(); rotate(photo.id, 90) }}
                        style={{ width: 26, height: 26, borderRadius: 5, border: '1px solid var(--border)', background: 'none', color: 'var(--text-secondary)', cursor: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <RotateCw size={11} />
                      </button>
                      <button title="Retake photo"
                        onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
                        onClick={(e) => { e.stopPropagation(); setRetakePhotoId(photo.id); router.push('/camera') }}
                        style={{ width: 26, height: 26, borderRadius: 5, border: '1px solid var(--border)', background: 'none', color: 'var(--text-secondary)', cursor: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Camera size={11} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Per-photo filter when selected */}
              <AnimatePresence>
                {selectedPhotoId && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                    style={{ marginTop: 12, overflow: 'hidden' }}>
                    <p className="label-text" style={{ marginBottom: 8 }}>Filter for selected photo</p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5 }}>
                      {PRESETS.map(p => (
                        <button key={p}
                          onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
                          onClick={() => setPhotoFilters({ ...photoFilters, [selectedPhotoId]: p })}
                          style={{
                            padding: '5px 2px', borderRadius: 6, fontSize: 9, fontWeight: 500,
                            border: `1px solid ${photoFilters[selectedPhotoId] === p ? '#e8a020' : 'var(--border)'}`,
                            background: photoFilters[selectedPhotoId] === p ? 'rgba(232,160,32,0.1)' : 'var(--bg-card)',
                            color: photoFilters[selectedPhotoId] === p ? '#e8a020' : 'var(--text-secondary)',
                            cursor: 'none', transition: 'all 120ms', textTransform: 'capitalize',
                          }}>
                          {p}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* ── Right: Decoration panel ── */}
        <div style={{ borderLeft: '1px solid var(--border)', background: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

          {/* Tab bar */}
          <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', overflowX: 'auto' }}>
            {TABS.map(({ id, icon: Icon, label }) => (
              <button key={id} onClick={() => setTab(id)}
                onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
                style={{
                  flex: 1, padding: '11px 4px', border: 'none', cursor: 'none',
                  background: 'none', fontSize: 10, fontWeight: 500,
                  color: tab === id ? '#e8a020' : 'var(--text-muted)',
                  letterSpacing: '0.05em', textTransform: 'uppercase',
                  borderBottom: tab === id ? '2px solid #e8a020' : '2px solid transparent',
                  transition: 'all 150ms', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                  minWidth: 60, whiteSpace: 'nowrap',
                }}>
                <Icon size={14} />
                {label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
            <AnimatePresence mode="wait">
              <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>

                {/* ── FRAME tab ── */}
                {tab === 'frame' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {(['solid','pattern','event','gradient'] as const).map(cat => (
                        <button key={cat} onClick={() => setThemeCategory(cat)}
                          onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
                          style={{ flex: 1, padding: '7px 4px', borderRadius: 8, border: 'none', cursor: 'none', fontSize: 10, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', background: themeCategory === cat ? '#e8a020' : 'var(--bg-card)', color: themeCategory === cat ? '#000' : 'var(--text-secondary)', transition: 'all 150ms' }}>
                          {cat}
                        </button>
                      ))}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      {THEMES[themeCategory as keyof typeof THEMES].map(({ id, label, color }: { id: string; label: string; color?: string }) => {
                        const sel = theme === id
                        return (
                          <button key={id}
                            onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
                            onClick={() => setTheme(id)}
                            style={{
                              display: 'flex', alignItems: 'center', gap: 8, padding: '9px 10px',
                              background: sel ? 'rgba(232,160,32,0.06)' : 'var(--bg-card)',
                              border: `1px solid ${sel ? '#e8a020' : 'var(--border)'}`,
                              borderRadius: 8, cursor: 'none', textAlign: 'left',
                              transition: 'all 150ms',
                            }}>
                            {color
                              ? <div style={{ width: 24, height: 24, borderRadius: 5, background: color, border: '1px solid rgba(0,0,0,0.1)', flexShrink: 0 }} />
                              : THEME_GRADIENTS[id] 
                                ? <div style={{ width: 24, height: 24, borderRadius: 5, background: `linear-gradient(to bottom, ${THEME_GRADIENTS[id][0]}, ${THEME_GRADIENTS[id][1]})`, border: '1px solid rgba(0,0,0,0.1)', flexShrink: 0 }} />
                                : <div style={{ width: 24, height: 24, borderRadius: 5, background: THEME_COLORS[id] ?? 'var(--bg-tertiary)', border: '1px solid var(--border)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>{THEME_EMOJIS[id] ?? '✦'}</div>
                            }
                            <span style={{ fontSize: 11, color: sel ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: sel ? 600 : 400 }}>{label}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* ── FILTERS tab ── */}
                {tab === 'filters' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      Apply a global filter to all photos, or click a photo on the left to apply per-photo.
                    </p>
                    <div>
                      <p className="label-text" style={{ marginBottom: 8 }}>Global Preset</p>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                        {PRESETS.map((p) => (
                          <button key={p}
                            onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
                            onClick={() => {
                              setFilterSettings({ preset: p })
                              const updated: Record<string,string> = {}
                              photos.forEach(ph => { updated[ph.id] = p })
                              setPhotoFilters(updated)
                            }}
                            style={{
                              padding: '7px 3px', borderRadius: 6, fontSize: 9, fontWeight: 500,
                              border: `1px solid ${filterSettings.preset === p ? '#e8a020' : 'var(--border)'}`,
                              background: filterSettings.preset === p ? 'rgba(232,160,32,0.1)' : 'var(--bg-card)',
                              color: filterSettings.preset === p ? '#e8a020' : 'var(--text-secondary)',
                              cursor: 'none', transition: 'all 120ms', textTransform: 'capitalize', letterSpacing: '0.04em',
                            }}>
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="label-text" style={{ marginBottom: 8 }}>Adjustments</p>
                      {(['brightness','contrast','saturation'] as const).map(key => (
                        <div key={key} style={{ marginBottom: 14 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                            <span style={{ fontSize: 12, color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{key}</span>
                            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{filterSettings[key]}%</span>
                          </div>
                          <input type="range" min={key === 'saturation' ? 0 : 50} max={200} value={filterSettings[key]}
                            onChange={(e) => setFilterSettings({ [key]: Number(e.target.value), preset: 'original' })}
                            style={{ width: '100%', accentColor: '#e8a020' }} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── BACKDROP tab ── */}
                {tab === 'backdrop' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 8 }}>
                      Add a colour overlay or vignette on top of your strip.
                    </p>
                    {[
                      { id: 'none',    label: 'None', desc: 'No overlay' },
                      { id: 'warm',    label: 'Warm Amber', desc: 'Golden glow' },
                      { id: 'cool',    label: 'Cool Blue', desc: 'Crisp & airy' },
                      { id: 'pink',    label: 'Rosy Pink', desc: 'Soft & dreamy' },
                      { id: 'golden',  label: 'Golden Hour', desc: 'Sun-kissed' },
                      { id: 'mist',    label: 'White Mist', desc: 'Ethereal haze' },
                      { id: 'vignette', label: 'Vignette', desc: 'Dark corners' },
                    ].map(({ id, label, desc }) => (
                      <button key={id}
                        onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
                        onClick={() => setBackdrop(id)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 12, padding: '11px 12px',
                          borderRadius: 8, cursor: 'none', textAlign: 'left', border: `1px solid ${backdrop === id ? '#e8a020' : 'var(--border)'}`,
                          background: backdrop === id ? 'rgba(232,160,32,0.06)' : 'var(--bg-card)',
                          transition: 'all 150ms',
                        }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: 6, flexShrink: 0,
                          background: backdropOverlays[id] === 'none' ? 'var(--bg-tertiary)' : backdropOverlays[id],
                          border: '1px solid var(--border)',
                        }} />
                        <div>
                          <p style={{ fontSize: 13, fontWeight: backdrop === id ? 600 : 400, color: backdrop === id ? 'var(--text-primary)' : 'var(--text-secondary)', margin: 0 }}>{label}</p>
                          <p style={{ fontSize: 10, color: 'var(--text-muted)', margin: 0 }}>{desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* ── STICKERS tab ── */}
                {tab === 'stickers' && (
                  <div>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 10 }}>
                      Stickers are decorative overlays on the strip preview.
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                      {STICKERS.map((emoji) => (
                        <button key={emoji}
                          onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
                          onClick={() => setStickers([...stickers, { 
                            id: `s-${Date.now()}`, 
                            emoji, 
                            x: 0.2 + Math.random() * 0.6, 
                            y: 0.2 + Math.random() * 0.6, 
                            size: 48,
                            rotation: Math.floor(Math.random() * 60) - 30 
                          }])}
                          style={{ fontSize: 24, padding: 8, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, cursor: 'none', transition: 'all 120ms' }}>
                          {emoji}
                        </button>
                      ))}
                    </div>
                    {stickers.length > 0 && (
                      <div style={{ marginTop: 14 }}>
                        <p className="label-text" style={{ marginBottom: 8 }}>Added stickers</p>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {stickers.map((s) => (
                            <div key={s.id} style={{ position: 'relative' }}>
                              <span style={{ fontSize: 22 }}>{s.emoji}</span>
                              <button onClick={() => setStickers(stickers.filter(st => st.id !== s.id))}
                                onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
                                style={{ position: 'absolute', top: -6, right: -6, width: 16, height: 16, borderRadius: '50%', background: '#e8a020', color: '#000', border: 'none', fontSize: 9, cursor: 'none', fontWeight: 700 }}>×</button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ── VIBE tab ── */}
                {tab === 'vibe' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 4 }}>
                      Vibes apply a preset filter and colour mood to your whole strip at once.
                    </p>
                    {EXPERIENCES.map((exp) => {
                      const sel = experience === exp.id
                      return (
                        <button key={exp.id}
                          onMouseEnter={() => setCursorState('link')} onMouseLeave={() => setCursorState('default')}
                          onClick={() => applyExperience(exp)}
                          style={{
                            display: 'flex', alignItems: 'center', gap: 14, padding: '12px 14px',
                            background: sel ? `color-mix(in srgb, ${exp.accent}18, var(--bg-card))` : 'var(--bg-card)',
                            border: `1px solid ${sel ? exp.accent : 'var(--border)'}`,
                            borderRadius: 10, cursor: 'none', textAlign: 'left',
                            boxShadow: sel ? `0 0 0 1px ${exp.accent}30` : 'none',
                            transition: 'all 200ms',
                          }}>
                          <span style={{ fontSize: 26 }}>{exp.emoji}</span>
                          <div style={{ flex: 1 }}>
                            <p style={{ fontSize: 14, fontWeight: 600, color: sel ? 'var(--text-primary)' : 'var(--text-secondary)', margin: 0 }}>{exp.label}</p>
                            <p style={{ fontSize: 11, color: sel ? exp.accent : 'var(--text-muted)', margin: '2px 0 0', textTransform: 'capitalize' }}>
                              preset: {exp.preset}
                            </p>
                          </div>
                          {sel && <span style={{ color: exp.accent, fontWeight: 700, fontSize: 14 }}>✓</span>}
                        </button>
                      )
                    })}
                  </div>
                )}

              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .editor-grid { grid-template-columns: 1fr !important; }
          .editor-inner { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
