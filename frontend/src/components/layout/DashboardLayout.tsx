import { FC, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Shield, Activity, Settings,
  LogOut, Menu, ChevronRight, Bell
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils'

interface NavItem {
  to: string
  icon: FC<{ className?: string }>
  label: string
}

const navItems: NavItem[] = [
  { to: '/dashboard',           icon: LayoutDashboard, label: 'Dashboard'    },
  { to: '/dashboard/tokens',   icon: Shield,           label: 'Tokens'       },
  { to: '/dashboard/activity', icon: Activity,         label: 'Activity'     },
  { to: '/dashboard/settings', icon: Settings,         label: 'Settings'     },
]

interface SidebarContentProps {
  onNavigate: () => void
  onLogout: () => void
}

function SidebarContent({ onNavigate, onLogout }: SidebarContentProps) {
  const { user } = useAuthStore()

  return (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-surface-400/40">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-villain-950 border border-villain-800/60 flex items-center justify-center glow-villain shrink-0">
            <span className="text-base">🦹</span>
          </div>
          <div>
            <div className="font-display font-bold text-white text-lg leading-none">VILLAIN</div>
            <div className="text-villain-500 text-xs font-mono mt-0.5">v1.0.0</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={to === '/dashboard'}
            onClick={onNavigate}
            className={({ isActive }) => cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group',
              isActive
                ? 'bg-villain-950/80 text-villain-300 border border-villain-800/40'
                : 'text-zinc-500 hover:text-zinc-200 hover:bg-surface-300'
            )}
          >
            {({ isActive }) => (
              <>
                <Icon className={cn('w-4 h-4 shrink-0', isActive ? 'text-villain-400' : 'text-zinc-600 group-hover:text-zinc-400')} />
                {label}
                {isActive && <ChevronRight className="w-3 h-3 ml-auto text-villain-600" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 pb-4 border-t border-surface-400/40 pt-3">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-surface-200 mb-2">
          <div className="w-8 h-8 rounded-lg bg-villain-950 border border-villain-800/40 flex items-center justify-center shrink-0">
            <span className="text-xs font-mono text-villain-400">{user?.username?.[0]?.toUpperCase()}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-white truncate">{user?.username}</div>
            <div className="text-xs text-zinc-500 truncate font-mono">{user?.email}</div>
          </div>
        </div>
        <button onClick={onLogout}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-950/30 text-sm transition-all">
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </div>
  )
}

interface Props {
  children: React.ReactNode
}

export default function DashboardLayout({ children }: Props) {
  const navigate = useNavigate()
  const { logout } = useAuthStore()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    toast.success('Logged out')
    navigate('/login')
  }

  const handleMobileClose = () => setMobileOpen(false)

  return (
    <div className="flex h-dvh bg-surface-0 overflow-hidden">

      <aside className="hidden md:flex flex-col w-56 bg-surface-50 border-r border-surface-400/40 shrink-0">
        <SidebarContent onNavigate={handleMobileClose} onLogout={handleLogout} />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/60 z-40 md:hidden"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={handleMobileClose}
            />
            <motion.aside
              className="fixed left-0 top-0 bottom-0 w-56 bg-surface-50 border-r border-surface-400/40 z-50 md:hidden flex flex-col"
              initial={{ x: -224 }} animate={{ x: 0 }} exit={{ x: -224 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            >
              <SidebarContent onNavigate={handleMobileClose} onLogout={handleLogout} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 border-b border-surface-400/40 bg-surface-50/50 backdrop-blur-sm flex items-center px-4 gap-3 shrink-0">
          <button className="md:hidden p-1.5 rounded-lg hover:bg-surface-300 text-zinc-400"
            onClick={() => setMobileOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          <button className="relative p-2 rounded-lg hover:bg-surface-300 text-zinc-500 hover:text-zinc-300 transition-colors">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-villain-500 rounded-full" />
          </button>
          <div className="text-xs font-mono text-zinc-600">
            {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="h-full"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  )
}