'use client'

import { useEffect, useRef } from 'react'

export function RainBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId: number
    let w: number = 0
    let h: number = 0

    let mouseX = -1000
    let mouseY = -1000

    const resize = () => {
      w = canvas.width = window.innerWidth
      h = canvas.height = window.innerHeight
    }
    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY
    }
    const onMouseLeave = () => {
      mouseX = -1000
      mouseY = -1000
    }

    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseleave', onMouseLeave)
    resize()

    // Raindrops
    const drops: { x: number; y: number; speed: number; length: number; opacity: number }[] = []
    const numDrops = 100 // Adjust density

    for (let i = 0; i < numDrops; i++) {
      drops.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        speed: Math.random() * 15 + 10,
        length: Math.random() * 40 + 20,
        opacity: Math.random() * 0.4 + 0.1,
      })
    }

    const draw = () => {
      // Clear with trailing effect to create motion blur
      // Read dynamic background color from CSS vars (light/dark mode support)
      const bgRgb = getComputedStyle(document.body).getPropertyValue('--hero-bg-rgb').trim() || '0, 0, 0'
      ctx.fillStyle = `rgba(${bgRgb}, 0.2)`
      ctx.fillRect(0, 0, w, h)

      drops.forEach(drop => {
        // --- Interactivity ---
        // Calculate distance to mouse
        const dx = drop.x - mouseX
        const dy = drop.y - mouseY
        const dist = Math.sqrt(dx * dx + dy * dy)
        
        let repelX = 0
        const maxDist = 150
        if (dist < maxDist && mouseY > 0) {
          const force = (maxDist - dist) / maxDist
          repelX = (dx / dist) * force * 5 // Push away horizontally
        }

        drop.x += repelX

        // ---------------------

        ctx.beginPath()
        const gradient = ctx.createLinearGradient(drop.x, drop.y, drop.x - repelX * (drop.length/drop.speed), drop.y + drop.length)
        gradient.addColorStop(0, `rgba(232, 160, 32, 0)`)
        gradient.addColorStop(1, `rgba(232, 160, 32, ${drop.opacity})`)
        
        ctx.strokeStyle = gradient
        ctx.lineWidth = 1.5
        ctx.moveTo(drop.x, drop.y)
        // Draw line slightly angled if repelled
        ctx.lineTo(drop.x - repelX * (drop.length/drop.speed), drop.y + drop.length)
        ctx.stroke()

        drop.y += drop.speed

        if (drop.y > h || drop.x < 0 || drop.x > w) {
          drop.y = -drop.length
          drop.x = Math.random() * w
          drop.speed = Math.random() * 15 + 10
        }
      })

      animationFrameId = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseleave', onMouseLeave)
      cancelAnimationFrame(animationFrameId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0
      }}
      aria-hidden="true"
    />
  )
}
