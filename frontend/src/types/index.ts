export type TokenType =
  | 'ENV_FILE'
  | 'API_KEY'
  | 'GIT_CREDENTIAL'
  | 'DATABASE_ENTRY'
  | 'URL_REDIRECT'

export type TokenStatus = 'ACTIVE' | 'TRIGGERED' | 'DISABLED' | 'EXPIRED'

export interface User {
  id: string
  email: string
  username: string
  lastLoginAt?: string
  createdAt: string
}

export interface HoneyToken {
  id: string
  name: string
  description?: string
  tokenType: TokenType
  tokenId: string
  status: TokenStatus
  deployedAt?: string
  pingCount: number
  lastPingAt?: string
  beaconUrl?: string
  createdAt: string
  updatedAt: string
  createdBy?: { username: string }
  _count?: { activations: number }
}

export interface Activation {
  id: string
  tokenId: string
  ipAddress: string
  userAgent?: string
  referrer?: string
  country?: string
  city?: string
  latitude?: number
  longitude?: number
  createdAt: string
  token?: { name: string; tokenType: TokenType }
}

export interface DashboardStats {
  total: number
  active: number
  triggered: number
  disabled: number
  recentActivations: Activation[]
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  message?: string
  error?: string
}

export interface MfaStatus {
  enabled: boolean
}

export interface MfaSecret {
  secret: string
  otpauthUrl: string
}

export interface LoginResult {
  mfaRequired?: boolean
  user?: Pick<User, 'id' | 'email' | 'username'>
  accessToken?: string
  refreshToken?: string
}

export interface AuthState {
  user: User | null
  accessToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
}