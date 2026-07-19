'use client'

import { useEffect, useRef } from 'react'

export function BubbleBackground() {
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

    const bubbles: { x: number; y: number; radius: number; speedY: number; speedX: number; opacity: number }[] = []
    const numBubbles = 150 // High density of bubbles

    for (let i = 0; i < numBubbles; i++) {
      bubbles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        radius: Math.random() * 14 + 4, // Variable sizes
        speedY: Math.random() * 1.5 + 0.5, // Float upwards
        speedX: (Math.random() - 0.5) * 0.8, // Slight horizontal drift
        opacity: Math.random() * 0.5 + 0.1,
      })
    }

    const draw = () => {
      // Clear canvas fully transparent
      ctx.clearRect(0, 0, w, h)

      const bubbleRgb = getComputedStyle(document.body).getPropertyValue('--bubble-rgb').trim() || '255, 255, 255'

      bubbles.forEach(bubble => {
        // Interactivity - Repel from mouse
        const dx = bubble.x - mouseX
        const dy = bubble.y - mouseY
        const dist = Math.sqrt(dx * dx + dy * dy)
        
        const maxDist = 200
        if (dist < maxDist && mouseY > 0) {
          const force = (maxDist - dist) / maxDist
          // Push away more smoothly
          bubble.x += (dx / dist) * force * 4
          bubble.y += (dy / dist) * force * 4
        }

        // Float up and drift
        bubble.y -= bubble.speedY
        bubble.x += bubble.speedX

        // Draw bubble (circle outline with slight fill)
        ctx.beginPath()
        ctx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(${bubbleRgb}, ${bubble.opacity})` // Dynamic bubbles
        ctx.lineWidth = 1.2
        ctx.stroke()
        
        ctx.fillStyle = `rgba(${bubbleRgb}, ${bubble.opacity * 0.2})`
        ctx.fill()

        // Reset if off screen (bottom to top, left/right wrap)
        if (bubble.y < -bubble.radius * 2) {
          bubble.y = h + bubble.radius * 2
          bubble.x = Math.random() * w
        }
        if (bubble.x > w + bubble.radius * 2) {
          bubble.x = -bubble.radius * 2
        } else if (bubble.x < -bubble.radius * 2) {
          bubble.x = w + bubble.radius * 2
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
