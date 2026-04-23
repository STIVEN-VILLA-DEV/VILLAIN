import { ReactNode } from 'react'
import { motion } from 'framer-motion'

interface AuthLayoutProps {
  children: ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-dvh bg-surface-0 flex items-center justify-center overflow-hidden relative">
      <div className="absolute inset-0 bg-grid opacity-100" />

      <motion.div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full"
        style={{ background: 'radial-gradient(ellipse, rgba(229,40,40,0.08) 0%, transparent 70%)' }}
        animate={{ scale: [1, 1.05, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-villain-600/30 to-transparent pointer-events-none"
        animate={{ y: ['-100vh', '100vh'] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
      />

      <div className="absolute top-8 left-8 flex flex-col gap-1">
        {[1, 2, 3].map((i) => (
          <motion.div
            key={i}
            className="h-px bg-villain-600/40"
            initial={{ width: 0 }}
            animate={{ width: 24 + i * 12 }}
            transition={{ delay: i * 0.1, duration: 0.6 }}
          />
        ))}
      </div>

      <div className="absolute bottom-8 right-8 flex flex-col gap-1 items-end">
        {[1, 2, 3].map((i) => (
          <motion.div
            key={i}
            className="h-px bg-villain-600/40"
            initial={{ width: 0 }}
            animate={{ width: 24 + i * 12 }}
            transition={{ delay: i * 0.1, duration: 0.6 }}
          />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-sm mx-4"
      >
        {children}
      </motion.div>
    </div>
  )
}