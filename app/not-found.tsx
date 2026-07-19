'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Camera } from 'lucide-react'

export default function NotFound() {
  return (
    <div style={{
      minHeight: '100svh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', padding: 32, textAlign: 'center',
    }}>
      {/* Aurora blobs in background */}
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
        <div className="aurora-blob-1" style={{
          position: 'absolute', top: '20%', left: '15%',
          width: 400, height: 400, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(232,160,32,0.06) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }} />
        <div className="aurora-blob-2" style={{
          position: 'absolute', bottom: '20%', right: '15%',
          width: 350, height: 350, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(232,160,32,0.04) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }} />
      </div>

      <div style={{ position: 'relative', zIndex: 1 }}>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, type: 'spring', bounce: 0.4 }}
          style={{
            width: 80, height: 80, borderRadius: '50%',
            background: 'rgba(232,160,32,0.1)', border: '1px solid rgba(232,160,32,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 28px', color: '#e8a020',
          }}>
          <Camera size={32} />
        </motion.div>

        <motion.h1 className="font-display"
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{ fontSize: 'clamp(36px, 5vw, 64px)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>
          404
        </motion.h1>

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
          style={{ fontSize: 18, color: 'var(--text-secondary)', marginBottom: 36, lineHeight: 1.6, maxWidth: 400 }}>
          This shot didn&apos;t develop. The page you&apos;re looking for doesn&apos;t exist.
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/" style={{
            padding: '13px 32px', background: '#e8a020', color: '#000',
            borderRadius: 8, fontWeight: 600, textDecoration: 'none', fontSize: 15,
          }}>
            Back to Home
          </Link>
          <Link href="/experience" style={{
            padding: '13px 28px', background: 'var(--bg-card)', color: 'var(--text-secondary)',
            borderRadius: 8, border: '1px solid var(--border)', textDecoration: 'none', fontSize: 15,
          }}>
            Start a Session
          </Link>
        </motion.div>
      </div>
    </div>
  )
}
