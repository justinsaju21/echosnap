'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCursor } from './CustomCursor'

const STEPS = [
  { href: '/',        label: 'Home' },
  { href: '/camera',  label: 'Camera' },
  { href: '/editor',  label: 'Editor' },
  { href: '/preview', label: 'Preview' },
]

function EchoSnapLogo() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      style={{ width: 22, height: 22, display: 'inline-block', verticalAlign: 'middle' }}>
      <rect x="2" y="7" width="20" height="14" rx="3" />
      <circle cx="12" cy="14" r="4" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <circle cx="18" cy="10" r="1" fill="#e8a020" stroke="none" />
    </svg>
  )
}

function ThemeToggle() {
  const [dark, setDark] = useState(true)
  const { setCursorState } = useCursor()

  useEffect(() => {
    const stored = localStorage.getItem('echosnap-theme')
    if (stored === 'light') {
      document.documentElement.classList.add('light')
      setDark(false)
    }
  }, [])

  const toggle = () => {
    const next = !dark
    setDark(next)
    if (next) {
      document.documentElement.classList.remove('light')
      localStorage.setItem('echosnap-theme', 'dark')
    } else {
      document.documentElement.classList.add('light')
      localStorage.setItem('echosnap-theme', 'light')
    }
  }

  return (
    <motion.button
      onClick={toggle}
      onMouseEnter={() => setCursorState('link')}
      onMouseLeave={() => setCursorState('default')}
      aria-label="Toggle theme"
      whileHover={{ scale: 1.1, rotate: dark ? 15 : -15 }}
      whileTap={{ scale: 0.9 }}
      style={{
        background: 'none', border: '1px solid var(--border)',
        borderRadius: '50%', width: 36, height: 36,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: 'var(--text-secondary)', cursor: 'none',
        transition: 'border-color 150ms, color 150ms', fontSize: 15,
      }}
    >
      {dark ? '☀' : '◑'}
    </motion.button>
  )
}

export default function Navbar() {
  const pathname = usePathname()
  const { setCursorState } = useCursor()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        padding: '0 32px', height: 64,
        display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center',
        background: scrolled ? 'color-mix(in srgb, var(--bg-primary) 85%, transparent)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid var(--border)' : '1px solid transparent',
        transition: 'background 400ms, border-color 400ms, backdrop-filter 400ms',
      }}
    >
      {/* Logo */}
      <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
        <Link
          href="/"
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            fontFamily: "'Playfair Display', serif", fontSize: 18,
            color: 'var(--text-primary)', textDecoration: 'none', letterSpacing: '0.02em',
          }}
          onMouseEnter={() => setCursorState('link')}
          onMouseLeave={() => setCursorState('default')}
        >
          <span style={{ color: '#e8a020' }}><EchoSnapLogo /></span>
          <span style={{ verticalAlign: 'middle' }}>ECHOSnap</span>
        </Link>
      </div>

      {/* Desktop nav — only show relevant wizard steps */}
      <nav style={{ display: 'flex', gap: 4, alignItems: 'center', justifyContent: 'center' }} className="hide-mobile">
        {STEPS.slice(1).map((step, i) => {
          const isActive = pathname === step.href
          return (
            <motion.div key={step.href} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.06 }} whileHover="hover" whileTap="tap"
              variants={{ hover: { y: -2 }, tap: { scale: 0.95 } }}>
              <Link href={step.href}
                onMouseEnter={() => setCursorState('link')}
                onMouseLeave={() => setCursorState('default')}
                style={{
                  position: 'relative', display: 'block', padding: '8px 12px',
                  fontSize: 12, fontWeight: isActive ? 500 : 400,
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  textDecoration: 'none', letterSpacing: '0.04em', transition: 'color 150ms',
                }}>
                <span style={{ position: 'relative', zIndex: 1 }}>{step.label}</span>
                <motion.div
                  initial={{ scaleX: isActive ? 1 : 0, opacity: isActive ? 1 : 0 }}
                  animate={{ scaleX: isActive ? 1 : 0, opacity: isActive ? 1 : 0 }}
                  style={{
                    position: 'absolute', bottom: 4, left: 12, right: 12, height: 1,
                    background: '#e8a020', transformOrigin: 'center',
                  }} />
              </Link>
            </motion.div>
          )
        })}
      </nav>

      {/* Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'flex-end' }}>
        <ThemeToggle />
        <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} className="hide-mobile">
          <Link href="/camera"
            onMouseEnter={() => setCursorState('feature')}
            onMouseLeave={() => setCursorState('default')}
            style={{
              display: 'block', padding: '8px 18px',
              background: '#e8a020', color: '#000',
              borderRadius: 8, fontSize: 12, fontWeight: 600,
              textDecoration: 'none', letterSpacing: '0.06em',
            }}>
            Shoot Now
          </Link>
        </motion.div>
        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
          className="show-mobile" onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          style={{ background: 'none', border: 'none', color: 'var(--text-primary)', fontSize: 24, cursor: 'none' }}>
          {menuOpen ? '×' : '≡'}
        </motion.button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }}
            style={{
              position: 'absolute', top: 64, left: 0, right: 0,
              background: 'color-mix(in srgb, var(--bg-primary) 95%, transparent)',
              backdropFilter: 'blur(20px)', borderBottom: '1px solid var(--border)',
              display: 'flex', flexDirection: 'column', padding: '16px 32px 28px', gap: 16,
              overflow: 'hidden',
            }} className="show-mobile">
            {STEPS.map((step) => (
              <Link key={step.href} href={step.href} onClick={() => setMenuOpen(false)}
                style={{
                  fontSize: 15, fontWeight: pathname === step.href ? 500 : 400,
                  color: pathname === step.href ? 'var(--text-primary)' : 'var(--text-secondary)',
                  textDecoration: 'none', letterSpacing: '0.04em',
                }}>
                {step.label}
              </Link>
            ))}
            <Link href="/camera" onClick={() => setMenuOpen(false)}
              style={{
                display: 'block', padding: '12px 20px', background: '#e8a020', color: '#000',
                borderRadius: 8, fontSize: 14, fontWeight: 600, textDecoration: 'none',
                textAlign: 'center', letterSpacing: '0.04em', marginTop: 8,
              }}>
              Start Shooting
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 768px) {
          .hide-mobile { display: none !important; }
          .show-mobile { display: flex !important; }
          header { grid-template-columns: 1fr auto !important; }
        }
        @media (min-width: 769px) { .show-mobile { display: none !important; } }
      `}</style>
    </motion.header>
  )
}
