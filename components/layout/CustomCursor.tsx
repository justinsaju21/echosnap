'use client'

import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

type CursorState = 'default' | 'link' | 'feature' | 'capture'

interface CursorContextType {
  setCursorState: (state: CursorState) => void
}

const CursorContext = createContext<CursorContextType>({ setCursorState: () => {} })

export function useCursor() {
  return useContext(CursorContext)
}

export function CursorProvider({ children }: { children: React.ReactNode }) {
  const [cursorState, setCursorState] = useState<CursorState>('default')
  const [visible, setVisible] = useState(false)

  const cursorX = useMotionValue(-100)
  const cursorY = useMotionValue(-100)

  const springConfig = { damping: 28, stiffness: 300, mass: 0.5 }
  const springX = useSpring(cursorX, springConfig)
  const springY = useSpring(cursorY, springConfig)

  useEffect(() => {
    const move = (e: MouseEvent) => {
      cursorX.set(e.clientX)
      cursorY.set(e.clientY)
      if (!visible) setVisible(true)
    }
    const leave = () => setVisible(false)
    window.addEventListener('mousemove', move)
    document.addEventListener('mouseleave', leave)
    return () => {
      window.removeEventListener('mousemove', move)
      document.removeEventListener('mouseleave', leave)
    }
  }, [visible, cursorX, cursorY])

  const cursorSize = cursorState === 'link' ? 40 : cursorState === 'feature' ? 56 : cursorState === 'capture' ? 64 : 16
  const cursorBg =
    cursorState === 'default' ? 'rgba(255,255,255,1)' :
    'rgba(255,255,255,0.9)'
  const cursorBorder =
    cursorState === 'link' ? '1px solid rgba(255,255,255,0.6)' :
    cursorState === 'feature' || cursorState === 'capture' ? '1px solid rgba(255,255,255,0.8)' :
    'none'

  return (
    <CursorContext.Provider value={{ setCursorState }}>
      <motion.div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          x: springX,
          y: springY,
          translateX: '-50%',
          translateY: '-50%',
          width: cursorSize,
          height: cursorSize,
          borderRadius: '50%',
          background: cursorBg,
          border: cursorBorder,
          pointerEvents: 'none',
          zIndex: 9999,
          opacity: visible ? 1 : 0,
          mixBlendMode: 'difference',
        }}
        animate={{ width: cursorSize, height: cursorSize }}
        transition={{ type: 'spring', damping: 22, stiffness: 280 }}
      />
      {children}
    </CursorContext.Provider>
  )
}
