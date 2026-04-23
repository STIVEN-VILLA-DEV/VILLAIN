import { create } from 'zustand'
import api from '@/lib/api'
import type { User, AuthState, MfaStatus, MfaSecret } from '@/types'

interface AuthStore extends AuthState {
  login: (email: string, password: string) => Promise<{ mfaRequired?: boolean; user?: User }>
  loginWithMfa: (userId: string, token: string) => Promise<void>
  register: (email: string, username: string, password: string) => Promise<void>
  logout: () => Promise<void>
  checkAuth: () => Promise<void>
  setAccessToken: (token: string) => void
  fetchMfaStatus: () => Promise<MfaStatus>
  generateMfaSecret: () => Promise<MfaSecret>
  verifyAndEnableMfa: (token: string) => Promise<void>
  disableMfa: () => Promise<void>
  updateProfile: (data: { username?: string; currentPassword?: string; newPassword?: string }) => Promise<void>
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: true,

  setAccessToken: (token: string) => {
    set({ accessToken: token })
  },

  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password })
    const result = data.data

    if (result.mfaRequired) {
      return { mfaRequired: true, user: result.user }
    }

    const { user, accessToken } = result
    set({ user, isAuthenticated: true, accessToken, isLoading: false })
    return { mfaRequired: false, user }
  },

  loginWithMfa: async (userId, token) => {
    const { data } = await api.post('/auth/verify-mfa', { userId, token })
    const { user, accessToken } = data.data
    set({ user, isAuthenticated: true, accessToken, isLoading: false })
  },

  register: async (email, username, password) => {
    await api.post('/auth/register', { email, username, password })
  },

  logout: async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false })
    }
  },

  checkAuth: async () => {
    try {
      set({ isLoading: true })
      const { data } = await api.get('/auth/me')
      if (data.success && data.data) {
        set({ user: data.data as User, isAuthenticated: true, isLoading: false })
      } else {
        throw new Error('Not authenticated')
      }
    } catch {
      set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false })
    }
  },

  fetchMfaStatus: async () => {
    const { data } = await api.get('/mfa/status')
    return data.data
  },

  generateMfaSecret: async () => {
    const { data } = await api.post('/mfa/generate')
    return data.data
  },

  verifyAndEnableMfa: async (token: string) => {
    await api.post('/mfa/verify', { token })
  },

  disableMfa: async () => {
    await api.post('/mfa/disable')
  },

  updateProfile: async (data) => {
    await api.put('/auth/me', data)
    if (!data.newPassword) {
      try {
        const { data: res } = await api.get('/auth/me')
        if (res.success && res.data) {
          set({ user: res.data as User })
        }
      } catch {
        set({ user: null, accessToken: null, isAuthenticated: false })
      }
    }
  },
}))
